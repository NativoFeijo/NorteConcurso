import pg from 'pg';
const { Client } = pg;

const connectionString = 'postgresql://postgres:h4u1qfFBhkzzwlyj@db.lmurobmqeqaerjtapubd.supabase.co:5432/postgres';

async function initDb() {
  const client = new Client({
    connectionString: connectionString,
  });

  try {
    console.log('Conectando ao Supabase...');
    await client.connect();
    console.log('Conectado com sucesso!');

    console.log('Criando tabelas...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS subjects (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE
      );

      CREATE TABLE IF NOT EXISTS bancas (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE
      );

      CREATE TABLE IF NOT EXISTS careers (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL UNIQUE
      );

      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user', -- 'user', 'admin'
        plan TEXT DEFAULT 'free', -- 'free', 'pro', 'elite'
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS questions (
        id SERIAL PRIMARY KEY,
        subject_id INTEGER REFERENCES subjects(id),
        banca_id INTEGER REFERENCES bancas(id),
        career_id INTEGER REFERENCES careers(id),
        text TEXT NOT NULL,
        options JSONB NOT NULL,
        correct_option INTEGER NOT NULL,
        explanation TEXT,
        difficulty TEXT CHECK(difficulty IN ('Fácil', 'Médio', 'Difícil')),
        year INTEGER
      );

      CREATE TABLE IF NOT EXISTS user_progress (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        question_id INTEGER REFERENCES questions(id),
        is_correct BOOLEAN NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        amount DECIMAL(10,2) NOT NULL,
        method TEXT NOT NULL, -- 'pix', 'card'
        status TEXT DEFAULT 'pending', -- 'pending', 'completed', 'failed'
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS daily_usage (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        guest_id TEXT, -- For tracking non-logged in users (e.g., IP or session)
        count INTEGER DEFAULT 0,
        day DATE DEFAULT CURRENT_DATE,
        UNIQUE(user_id, day),
        UNIQUE(guest_id, day)
      );
    `);
    console.log('Tabelas criadas com sucesso!');

    // Seed data
    console.log('Inserindo dados iniciais...');
    
    // Inserir Admin
    await client.query(`
      INSERT INTO users (email, password, role, plan) 
      VALUES ('francdenisbr@gmail.com', 'master123', 'admin', 'elite') 
      ON CONFLICT (email) DO UPDATE SET 
        password = EXCLUDED.password,
        role = EXCLUDED.role,
        plan = EXCLUDED.plan
    `);
    console.log('Admin inserido/atualizado!');

    const subjects = ["Direito Constitucional", "Direito Administrativo", "Português", "Raciocínio Lógico", "Informática"];
    for (const s of subjects) {
      await client.query('INSERT INTO subjects (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [s]);
    }

    const bancas = ["FGV", "Cebraspe", "Vunesp", "FCC"];
    for (const b of bancas) {
      await client.query('INSERT INTO bancas (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [b]);
    }

    const careers = ["Policial", "Tribunais", "Administrativa", "Fiscal"];
    for (const c of careers) {
      await client.query('INSERT INTO careers (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [c]);
    }

    console.log('Inserindo questões iniciais...');
    const questions = [
      {
        subject_id: 1, banca_id: 1, career_id: 2,
        text: "Qual o prazo para impetrar mandado de segurança?",
        options: JSON.stringify(["120 dias", "90 dias", "60 dias", "30 dias"]),
        correct_option: 0,
        explanation: "O prazo é de 120 dias conforme a Lei 12.016/09.",
        difficulty: "Médio"
      },
      {
        subject_id: 2, banca_id: 2, career_id: 1,
        text: "A administração pública direta compreende:",
        options: JSON.stringify(["Autarquias e Fundações", "União, Estados, DF e Municípios", "Empresas Públicas", "Sociedades de Economia Mista"]),
        correct_option: 1,
        explanation: "A administração direta é composta pelos entes políticos.",
        difficulty: "Fácil"
      },
      {
        subject_id: 3, banca_id: 3, career_id: 3,
        text: "Assinale a alternativa correta quanto à concordância verbal:",
        options: JSON.stringify(["Fazem dez anos", "Faz dez anos", "Houveram muitos problemas", "Existia muitas dúvidas"]),
        correct_option: 1,
        explanation: "O verbo fazer indicando tempo decorrido é impessoal.",
        difficulty: "Médio"
      }
    ];

    for (const q of questions) {
      await client.query(`
        INSERT INTO questions (subject_id, banca_id, career_id, text, options, correct_option, explanation, difficulty)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [q.subject_id, q.banca_id, q.career_id, q.text, q.options, q.correct_option, q.explanation, q.difficulty]);
    }

    console.log('Questões iniciais inseridas!');

  } catch (err) {
    console.error('Erro ao inicializar banco de dados:', err);
  } finally {
    await client.end();
    console.log('Conexão encerrada.');
  }
}

initDb();
