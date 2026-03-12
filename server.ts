import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import pg from 'pg';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';

const { Pool } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = 'norte-concursos-secret-key-2026';

// Supabase Connection Pool
const pool = new Pool({
  connectionString: 'postgresql://postgres:h4u1qfFBhkzzwlyj@db.lmurobmqeqaerjtapubd.supabase.co:5432/postgres',
});

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  const PORT = 3000;

  // Auth Middleware
  const authenticate = async (req: any, res: any, next: any) => {
    const token = req.cookies.token;
    if (!token) {
      req.user = null;
      return next();
    }
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      const result = await pool.query("SELECT id, email, role, plan, avatar_url FROM users WHERE id = $1", [decoded.id]);
      req.user = result.rows[0] || null;
      next();
    } catch (err) {
      req.user = null;
      next();
    }
  };

  const requireAdmin = (req: any, res: any, next: any) => {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ error: "Acesso negado" });
    }
    next();
  };

  // Auth Routes
  app.post("/api/auth/register", async (req, res) => {
    const { email, password } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const result = await pool.query(
        "INSERT INTO users (email, password) VALUES ($1, $2) RETURNING id, email, role, plan, avatar_url",
        [email, hashedPassword]
      );
      const user = result.rows[0];
      const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
      res.cookie('token', token, { httpOnly: true, sameSite: 'none', secure: true });
      res.json(user);
    } catch (err) {
      res.status(400).json({ error: "Email já cadastrado" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    try {
      const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
      const user = result.rows[0];
      if (!user) return res.status(401).json({ error: "Usuário não encontrado" });

      // Check if it's the admin with plain text password (from seed) or hashed
      const isMatch = (password === user.password) || await bcrypt.compare(password, user.password);
      
      if (!isMatch) return res.status(401).json({ error: "Senha incorreta" });

      const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
      res.cookie('token', token, { httpOnly: true, sameSite: 'none', secure: true });
      
      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (err) {
      res.status(500).json({ error: "Erro no login" });
    }
  });

  app.post("/api/auth/logout", (req, res) => {
    res.clearCookie('token');
    res.json({ success: true });
  });

  app.get("/api/auth/me", authenticate, (req: any, res) => {
    res.json(req.user);
  });

  app.put("/api/auth/profile", authenticate, async (req: any, res) => {
    if (!req.user) return res.status(401).json({ error: "Login necessário" });
    const { avatar_url, password } = req.body;
    try {
      let query = "UPDATE users SET avatar_url = $1";
      let params: any[] = [avatar_url];
      
      if (password) {
        const hashedPassword = await bcrypt.hash(password, 10);
        query += ", password = $2 WHERE id = $3 RETURNING id, email, role, plan, avatar_url";
        params.push(hashedPassword, req.user.id);
      } else {
        query += " WHERE id = $2 RETURNING id, email, role, plan, avatar_url";
        params.push(req.user.id);
      }

      const result = await pool.query(query, params);
      res.json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: "Erro ao atualizar perfil" });
    }
  });

  // Usage Limit Middleware
  const checkUsage = async (req: any, res: any, next: any) => {
    const guestId = req.headers['x-guest-id'] || req.ip;
    const userId = req.user?.id;
    const plan = req.user?.plan || 'free';

    if (plan === 'pro' || plan === 'elite' || (req.user && req.user.role === 'admin')) {
      return next();
    }

    const limit = userId ? 10 : 5;
    const query = userId 
      ? "SELECT count FROM daily_usage WHERE user_id = $1 AND day = CURRENT_DATE"
      : "SELECT count FROM daily_usage WHERE guest_id = $1 AND day = CURRENT_DATE";
    const params = userId ? [userId] : [guestId];

    try {
      const result = await pool.query(query, params);
      const count = result.rows[0]?.count || 0;

      if (count >= limit) {
        return res.status(403).json({ 
          error: "Limite diário atingido", 
          limit, 
          needsAuth: !userId,
          needsUpgrade: !!userId 
        });
      }
      next();
    } catch (err) {
      next();
    }
  };

  // Ensure indexes for performance
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS exams (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        banca_id INTEGER REFERENCES bancas(id),
        career_id INTEGER REFERENCES careers(id),
        year INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await pool.query("ALTER TABLE questions ADD COLUMN IF NOT EXISTS exam_id INTEGER REFERENCES exams(id)");
    
    await pool.query("CREATE EXTENSION IF NOT EXISTS pg_trgm");
    await pool.query("CREATE INDEX IF NOT EXISTS idx_questions_subject ON questions(subject_id)");
    await pool.query("CREATE INDEX IF NOT EXISTS idx_questions_banca ON questions(banca_id)");
    await pool.query("CREATE INDEX IF NOT EXISTS idx_questions_career ON questions(career_id)");
    await pool.query("CREATE INDEX IF NOT EXISTS idx_questions_text_trgm ON questions USING gin (text gin_trgm_ops)");
    await pool.query("CREATE INDEX IF NOT EXISTS idx_questions_text_normalized ON questions (lower(regexp_replace(text, '\\s+', '', 'g')))");
    await pool.query("ALTER TABLE questions ADD COLUMN IF NOT EXISTS year INTEGER");
    await pool.query("ALTER TABLE questions ADD COLUMN IF NOT EXISTS image_url TEXT");
    await pool.query("ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT");
    console.log("Database indexes and schema verified");
  } catch (err) {
    console.error("Error creating indexes:", err);
  }

  // API Routes
  app.get("/api/subjects", async (req, res) => {
    try {
      const result = await pool.query("SELECT * FROM subjects ORDER BY name ASC");
      res.json(result.rows);
    } catch (err) {
      res.status(500).json({ error: "Erro ao buscar disciplinas" });
    }
  });

  app.get("/api/bancas", async (req, res) => {
    try {
      const result = await pool.query("SELECT * FROM bancas ORDER BY name ASC");
      res.json(result.rows);
    } catch (err) {
      res.status(500).json({ error: "Erro ao buscar bancas" });
    }
  });

  app.get("/api/careers", async (req, res) => {
    try {
      const result = await pool.query("SELECT * FROM careers ORDER BY name ASC");
      res.json(result.rows);
    } catch (err) {
      res.status(500).json({ error: "Erro ao buscar carreiras" });
    }
  });

  app.get("/api/questions", authenticate, async (req: any, res) => {
    const { subjectId, bancaId, careerId, search, difficulty, year, yearStart, yearEnd, limit = 10 } = req.query;
    const userId = req.user?.id;

    let query = `
      SELECT 
        q.*, 
        s.name as subject_name, 
        b.name as banca_name, 
        c.name as career_name,
        EXISTS(SELECT 1 FROM user_progress up WHERE up.question_id = q.id AND up.user_id = $1) as is_answered
      FROM questions q 
      JOIN subjects s ON q.subject_id = s.id
      JOIN bancas b ON q.banca_id = b.id
      JOIN careers c ON q.career_id = c.id
    `;
    const params: any[] = [userId || null];
    const conditions: string[] = [];
    
    if (subjectId) {
      conditions.push("q.subject_id = $" + (params.length + 1));
      params.push(subjectId);
    }
    if (bancaId) {
      conditions.push("q.banca_id = $" + (params.length + 1));
      params.push(bancaId);
    }
    if (careerId) {
      conditions.push("q.career_id = $" + (params.length + 1));
      params.push(careerId);
    }
    if (difficulty) {
      conditions.push("q.difficulty = $" + (params.length + 1));
      params.push(difficulty);
    }
    if (year) {
      conditions.push("q.year = $" + (params.length + 1));
      params.push(parseInt(year as string));
    }
    if (yearStart) {
      conditions.push("q.year >= $" + (params.length + 1));
      params.push(parseInt(yearStart as string));
    }
    if (yearEnd) {
      conditions.push("q.year <= $" + (params.length + 1));
      params.push(parseInt(yearEnd as string));
    }
    if (search) {
      conditions.push("q.text ILIKE $" + (params.length + 1));
      params.push(`%${search}%`);
    }
    
    if (conditions.length > 0) {
      query += " WHERE " + conditions.join(" AND ");
    }
    
    query += " ORDER BY RANDOM() LIMIT $" + (params.length + 1);
    params.push(limit);
    
    try {
      const result = await pool.query(query, params);
      res.json(result.rows);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erro ao buscar questões" });
    }
  });

  app.post("/api/answers", authenticate, checkUsage, async (req: any, res) => {
    const { questionId, isCorrect } = req.body;
    const userId = req.user?.id;
    const guestId = req.headers['x-guest-id'] || req.ip;

    try {
      await pool.query("BEGIN");
      
      // Save progress
      await pool.query(
        "INSERT INTO user_progress (user_id, question_id, is_correct) VALUES ($1, $2, $3)", 
        [userId || null, questionId, isCorrect]
      );

      // Update usage
      if (userId) {
        await pool.query(`
          INSERT INTO daily_usage (user_id, count, day) 
          VALUES ($1, 1, CURRENT_DATE) 
          ON CONFLICT (user_id, day) DO UPDATE SET count = daily_usage.count + 1
        `, [userId]);
      } else {
        await pool.query(`
          INSERT INTO daily_usage (guest_id, count, day) 
          VALUES ($1, 1, CURRENT_DATE) 
          ON CONFLICT (guest_id, day) DO UPDATE SET count = daily_usage.count + 1
        `, [guestId]);
      }

      await pool.query("COMMIT");
      res.json({ success: true });
    } catch (err) {
      await pool.query("ROLLBACK");
      res.status(500).json({ error: "Erro ao salvar progresso" });
    }
  });

  app.get("/api/stats", authenticate, async (req: any, res) => {
    const userId = req.user?.id;
    try {
      const statsResult = await pool.query(`
        SELECT 
          COUNT(*) as total,
          SUM(CASE WHEN is_correct = true THEN 1 ELSE 0 END) as correct,
          SUM(CASE WHEN is_correct = false THEN 1 ELSE 0 END) as wrong
        FROM user_progress
        WHERE user_id ${userId ? '= $1' : 'IS NULL'}
      `, userId ? [userId] : []);
      const stats = statsResult.rows[0];

      const bySubjectResult = await pool.query(`
        SELECT s.name, COUNT(up.id) as total, SUM(CASE WHEN up.is_correct = true THEN 1 ELSE 0 END) as correct
        FROM subjects s
        LEFT JOIN questions q ON q.subject_id = s.id
        LEFT JOIN user_progress up ON up.question_id = q.id AND up.user_id ${userId ? '= $1' : 'IS NULL'}
        GROUP BY s.id, s.name
      `, userId ? [userId] : []);
      const bySubject = bySubjectResult.rows;

      const dailyStatsResult = await pool.query(`
        SELECT 
          TO_CHAR(day, 'DD/MM') as date,
          count as total
        FROM daily_usage
        WHERE user_id ${userId ? '= $1' : 'IS NULL'}
        AND day > CURRENT_DATE - INTERVAL '7 days'
        ORDER BY day ASC
      `, userId ? [userId] : []);

      res.json({ 
        total: parseInt(stats.total) || 0, 
        correct: parseInt(stats.correct) || 0, 
        wrong: parseInt(stats.wrong) || 0, 
        bySubject: bySubject.map((s: any) => ({
          ...s,
          total: parseInt(s.total) || 0,
          correct: parseInt(s.correct) || 0
        })),
        daily: dailyStatsResult.rows.map((d: any) => ({
          ...d,
          total: parseInt(d.total) || 0
        }))
      });
    } catch (err) {
      res.status(500).json({ error: "Erro ao buscar estatísticas" });
    }
  });

  app.get("/api/simulado", authenticate, async (req, res) => {
    try {
      const subjectsResult = await pool.query("SELECT id FROM subjects");
      const subjects = subjectsResult.rows;
      let simuladoQuestions: any[] = [];
      
      for (const s of subjects) {
        const qsResult = await pool.query(`
          SELECT q.*, s.name as subject_name 
          FROM questions q 
          JOIN subjects s ON q.subject_id = s.id 
          WHERE q.subject_id = $1 
          ORDER BY RANDOM() 
          LIMIT 2
        `, [s.id]);
        simuladoQuestions = [...simuladoQuestions, ...qsResult.rows];
      }

      res.json(simuladoQuestions);
    } catch (err) {
      res.status(500).json({ error: "Erro ao gerar simulado" });
    }
  });

  app.get("/api/simulado/personalized", authenticate, async (req: any, res) => {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Login necessário para simulado personalizado" });

    try {
      // Find subjects with most errors
      const topErrorSubjects = await pool.query(`
        SELECT q.subject_id, COUNT(*) as error_count
        FROM user_progress up
        JOIN questions q ON up.question_id = q.id
        WHERE up.user_id = $1 AND up.is_correct = false
        GROUP BY q.subject_id
        ORDER BY error_count DESC
        LIMIT 3
      `, [userId]);

      // Find bancas with most errors
      const topErrorBancas = await pool.query(`
        SELECT q.banca_id, COUNT(*) as error_count
        FROM user_progress up
        JOIN questions q ON up.question_id = q.id
        WHERE up.user_id = $1 AND up.is_correct = false
        GROUP BY q.banca_id
        ORDER BY error_count DESC
        LIMIT 2
      `, [userId]);

      let simuladoQuestions: any[] = [];

      // If no errors yet, fallback to random
      if (topErrorSubjects.rows.length === 0 && topErrorBancas.rows.length === 0) {
        const fallback = await pool.query(`
          SELECT q.*, s.name as subject_name 
          FROM questions q 
          JOIN subjects s ON q.subject_id = s.id 
          ORDER BY RANDOM() 
          LIMIT 10
        `);
        return res.json(fallback.rows);
      }

      // Get questions from top error subjects
      for (const s of topErrorSubjects.rows) {
        const qs = await pool.query(`
          SELECT q.*, s.name as subject_name 
          FROM questions q 
          JOIN subjects s ON q.subject_id = s.id 
          WHERE q.subject_id = $1 
          ORDER BY RANDOM() 
          LIMIT 2
        `, [s.subject_id]);
        simuladoQuestions = [...simuladoQuestions, ...qs.rows];
      }

      // Get questions from top error bancas
      for (const b of topErrorBancas.rows) {
        const qs = await pool.query(`
          SELECT q.*, s.name as subject_name 
          FROM questions q 
          JOIN subjects s ON q.subject_id = s.id 
          WHERE q.banca_id = $1 
          ORDER BY RANDOM() 
          LIMIT 2
        `, [b.banca_id]);
        simuladoQuestions = [...simuladoQuestions, ...qs.rows];
      }

      // Fill up to 10 if needed
      if (simuladoQuestions.length < 10) {
        const needed = 10 - simuladoQuestions.length;
        const extra = await pool.query(`
          SELECT q.*, s.name as subject_name 
          FROM questions q 
          JOIN subjects s ON q.subject_id = s.id 
          WHERE q.id NOT IN (${simuladoQuestions.length > 0 ? simuladoQuestions.map(q => q.id).join(',') : '0'})
          ORDER BY RANDOM() 
          LIMIT $1
        `, [needed]);
        simuladoQuestions = [...simuladoQuestions, ...extra.rows];
      }

      res.json(simuladoQuestions.slice(0, 10));
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Erro ao gerar simulado personalizado" });
    }
  });

  // Admin Routes
  app.get("/api/admin/users", authenticate, requireAdmin, async (req, res) => {
    try {
      const result = await pool.query("SELECT id, email, role, plan, created_at, avatar_url FROM users ORDER BY created_at DESC");
      res.json(result.rows);
    } catch (err) {
      res.status(500).json({ error: "Erro ao buscar usuários" });
    }
  });

  app.post("/api/admin/users", authenticate, requireAdmin, async (req, res) => {
    const { email, password, role, plan } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const result = await pool.query(
        "INSERT INTO users (email, password, role, plan) VALUES ($1, $2, $3, $4) RETURNING id, email, role, plan, created_at, avatar_url",
        [email, hashedPassword, role || 'user', plan || 'free']
      );
      res.json(result.rows[0]);
    } catch (err) {
      res.status(400).json({ error: "Erro ao criar usuário. Email pode já existir." });
    }
  });

  app.put("/api/admin/users/:id", authenticate, requireAdmin, async (req, res) => {
    const { id } = req.params;
    const { email, password, role, plan } = req.body;
    try {
      let query = "UPDATE users SET email = $1, role = $2, plan = $3";
      let params: any[] = [email, role, plan, id];
      
      if (password) {
        const hashedPassword = await bcrypt.hash(password, 10);
        query += ", password = $5 WHERE id = $4 RETURNING id, email, role, plan, created_at, avatar_url";
        params = [email, role, plan, id, hashedPassword];
      } else {
        query += " WHERE id = $4 RETURNING id, email, role, plan, created_at, avatar_url";
      }

      const result = await pool.query(query, params);
      if (result.rows.length === 0) return res.status(404).json({ error: "Usuário não encontrado" });
      res.json(result.rows[0]);
    } catch (err) {
      res.status(500).json({ error: "Erro ao atualizar usuário" });
    }
  });

  app.get("/api/admin/settings/pix", authenticate, requireAdmin, async (req, res) => {
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS settings (
          key VARCHAR(255) PRIMARY KEY,
          value TEXT NOT NULL
        )
      `);
      const result = await pool.query("SELECT value FROM settings WHERE key = 'pix_key'");
      res.json({ pixKey: result.rows[0]?.value || '' });
    } catch (err) {
      res.status(500).json({ error: "Erro ao buscar chave PIX" });
    }
  });

  app.put("/api/admin/settings/pix", authenticate, requireAdmin, async (req, res) => {
    const { pixKey } = req.body;
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS settings (
          key VARCHAR(255) PRIMARY KEY,
          value TEXT NOT NULL
        )
      `);
      await pool.query(
        "INSERT INTO settings (key, value) VALUES ('pix_key', $1) ON CONFLICT (key) DO UPDATE SET value = $1",
        [pixKey]
      );
      res.json({ success: true, pixKey });
    } catch (err) {
      res.status(500).json({ error: "Erro ao salvar chave PIX" });
    }
  });

  app.get("/api/admin/payments", authenticate, requireAdmin, async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT p.*, u.email 
        FROM payments p 
        JOIN users u ON p.user_id = u.id 
        ORDER BY p.created_at DESC
      `);
      res.json(result.rows);
    } catch (err) {
      res.status(500).json({ error: "Erro ao buscar pagamentos" });
    }
  });

  app.get("/api/admin/stats", authenticate, requireAdmin, async (req, res) => {
    try {
      const totalUsers = await pool.query("SELECT COUNT(*) FROM users");
      const totalRevenue = await pool.query("SELECT SUM(amount) FROM payments WHERE status = 'completed'");
      const activePlans = await pool.query("SELECT plan, COUNT(*) FROM users GROUP BY plan");
      
      res.json({
        totalUsers: parseInt(totalUsers.rows[0].count),
        totalRevenue: parseFloat(totalRevenue.rows[0].sum || 0),
        activePlans: activePlans.rows
      });
    } catch (err) {
      res.status(500).json({ error: "Erro ao buscar estatísticas admin" });
    }
  });

  app.get("/api/admin/exams", authenticate, requireAdmin, async (req, res) => {
    try {
      const result = await pool.query(`
        SELECT e.*, b.name as banca_name, c.name as career_name,
        (SELECT COUNT(*) FROM questions q WHERE q.exam_id = e.id) as question_count
        FROM exams e
        LEFT JOIN bancas b ON e.banca_id = b.id
        LEFT JOIN careers c ON e.career_id = c.id
        ORDER BY e.created_at DESC
      `);
      res.json(result.rows);
    } catch (err) {
      console.error("Error fetching exams:", err);
      res.status(500).json({ error: "Erro ao buscar provas" });
    }
  });

  app.post("/api/admin/filter-duplicates", authenticate, requireAdmin, async (req, res) => {
    const { questions } = req.body;
    
    if (!Array.isArray(questions)) {
      return res.status(400).json({ error: "Formato inválido. Esperado um array de questões." });
    }

    try {
      const uniqueQuestions = [];
      let duplicateCount = 0;

      const results = await Promise.all(questions.map(async (q) => {
        if (!q.text) return { q, isDuplicate: false };
        const checkResult = await pool.query(
          `SELECT id FROM questions 
           WHERE lower(regexp_replace(text, '\\s+', '', 'g')) = lower(regexp_replace($1, '\\s+', '', 'g'))
           LIMIT 1`,
          [q.text]
        );
        return { q, isDuplicate: checkResult.rows.length > 0 };
      }));

      for (const res of results) {
        if (res.isDuplicate) {
          duplicateCount++;
        } else {
          uniqueQuestions.push(res.q);
        }
      }

      res.json({ uniqueQuestions, duplicateCount });
    } catch (err) {
      console.error("Error filtering duplicates:", err);
      res.status(500).json({ error: "Erro ao filtrar duplicatas" });
    }
  });

  app.post("/api/admin/save-questions", authenticate, requireAdmin, async (req, res) => {
    const { questions, examMetadata } = req.body;
    
    if (!Array.isArray(questions)) {
      return res.status(400).json({ error: "Formato inválido. Esperado um array de questões." });
    }

    try {
      await pool.query("BEGIN");

      let globalExamId = null;

      if (examMetadata) {
        // Get or create banca for exam
        let bancaResult = await pool.query("SELECT id FROM bancas WHERE name = $1", [examMetadata.banca]);
        let bancaId;
        if (bancaResult.rows.length === 0) {
          const newBanca = await pool.query("INSERT INTO bancas (name) VALUES ($1) RETURNING id", [examMetadata.banca]);
          bancaId = newBanca.rows[0].id;
        } else {
          bancaId = bancaResult.rows[0].id;
        }

        // Get or create career for exam
        let careerResult = await pool.query("SELECT id FROM careers WHERE name = $1", [examMetadata.career]);
        let careerId;
        if (careerResult.rows.length === 0) {
          const newCareer = await pool.query("INSERT INTO careers (name) VALUES ($1) RETURNING id", [examMetadata.career]);
          careerId = newCareer.rows[0].id;
        } else {
          careerId = careerResult.rows[0].id;
        }

        // Insert exam
        const examResult = await pool.query(
          "INSERT INTO exams (title, banca_id, career_id, year) VALUES ($1, $2, $3, $4) RETURNING id",
          [examMetadata.title || `Prova ${examMetadata.banca} - ${examMetadata.career} (${examMetadata.year})`, bancaId, careerId, examMetadata.year]
        );
        globalExamId = examResult.rows[0].id;
      }

      // Pre-check all duplicates in parallel to speed up saving
      const duplicateChecks = await Promise.all(questions.map(async (q) => {
        if (!q.text) return { q, isDuplicate: false };
        const checkResult = await pool.query(
          `SELECT id FROM questions 
           WHERE lower(regexp_replace(text, '\\s+', '', 'g')) = lower(regexp_replace($1, '\\s+', '', 'g'))
           LIMIT 1`,
          [q.text]
        );
        return { q, isDuplicate: checkResult.rows.length > 0 };
      }));

      const questionsToSave = duplicateChecks.filter(res => !res.isDuplicate).map(res => res.q);

      for (const q of questionsToSave) {
        // 1. Get or Create Subject
        let subjectResult = await pool.query("SELECT id FROM subjects WHERE name = $1", [q.subject]);
        let subjectId;
        if (subjectResult.rows.length === 0) {
          const newSubject = await pool.query("INSERT INTO subjects (name) VALUES ($1) RETURNING id", [q.subject]);
          subjectId = newSubject.rows[0].id;
        } else {
          subjectId = subjectResult.rows[0].id;
        }

        // 2. Get or Create Banca
        let bancaResult = await pool.query("SELECT id FROM bancas WHERE name = $1", [q.banca]);
        let bancaId;
        if (bancaResult.rows.length === 0) {
          const newBanca = await pool.query("INSERT INTO bancas (name) VALUES ($1) RETURNING id", [q.banca]);
          bancaId = newBanca.rows[0].id;
        } else {
          bancaId = bancaResult.rows[0].id;
        }

        // 3. Get or Create Career
        let careerResult = await pool.query("SELECT id FROM careers WHERE name = $1", [q.career]);
        let careerId;
        if (careerResult.rows.length === 0) {
          const newCareer = await pool.query("INSERT INTO careers (name) VALUES ($1) RETURNING id", [q.career]);
          careerId = newCareer.rows[0].id;
        } else {
          careerId = careerResult.rows[0].id;
        }

        // 4. Insert Question
        await pool.query(
          `INSERT INTO questions (exam_id, subject_id, banca_id, career_id, text, options, correct_option, explanation, difficulty, year, image_url) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
          [globalExamId, subjectId, bancaId, careerId, q.text, JSON.stringify(q.options), q.correct_option, q.explanation, q.difficulty, q.year, q.image_url]
        );
      }

      await pool.query("COMMIT");
      res.json({ success: true, count: questions.length });
    } catch (err) {
      await pool.query("ROLLBACK");
      console.error("Error saving questions:", err);
      res.status(500).json({ error: "Erro ao salvar questões no banco de dados" });
    }
  });

  // Payment Simulation
  app.post("/api/payments/simulate", authenticate, async (req: any, res) => {
    if (!req.user) return res.status(401).json({ error: "Login necessário" });
    const { amount, method, plan } = req.body;
    
    try {
      await pool.query("BEGIN");
      
      // Create payment
      await pool.query(
        "INSERT INTO payments (user_id, amount, method, status) VALUES ($1, $2, $3, 'completed')",
        [req.user.id, amount, method]
      );

      // Upgrade user plan
      await pool.query("UPDATE users SET plan = $1 WHERE id = $2", [plan, req.user.id]);

      await pool.query("COMMIT");
      res.json({ success: true });
    } catch (err) {
      await pool.query("ROLLBACK");
      res.status(500).json({ error: "Erro ao processar pagamento" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
