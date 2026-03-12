import pg from 'pg';
const { Client } = pg;

const connectionString = 'postgresql://postgres:h4u1qfFBhkzzwlyj@db.lmurobmqeqaerjtapubd.supabase.co:5432/postgres';

async function seedLawAcre() {
  const client = new Client({
    connectionString: connectionString,
  });

  try {
    console.log('Conectando ao Supabase...');
    await client.connect();
    console.log('Conectado com sucesso!');

    // 1. Add more subjects
    const newSubjects = [
      "Direito Civil", 
      "Direito Processual Civil", 
      "Direito do Trabalho", 
      "Direito Processual do Trabalho",
      "Direito Previdenciário",
      "Direito Eleitoral",
      "Direito Tributário",
      "Direito Ambiental",
      "Direito do Consumidor",
      "História do Acre",
      "Geografia do Acre"
    ];
    for (const s of newSubjects) {
      await client.query('INSERT INTO subjects (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [s]);
    }

    // 2. Add more careers
    const newCareers = [
      "Tribunal de Justiça (TJ)", 
      "Ministério Público (MP)", 
      "Defensoria Pública (DP)", 
      "Procuradoria (PGE/PGM)",
      "Carreira Jurídica",
      "Educação",
      "Saúde"
    ];
    for (const c of newCareers) {
      await client.query('INSERT INTO careers (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [c]);
    }

    // Get IDs
    const subjectsMap: any = {};
    const resSubs = await client.query('SELECT id, name FROM subjects');
    resSubs.rows.forEach(r => subjectsMap[r.name] = r.id);

    const careersMap: any = {};
    const resCareers = await client.query('SELECT id, name FROM careers');
    resCareers.rows.forEach(r => careersMap[r.name] = r.id);

    const bancasMap: any = {};
    const resBancas = await client.query('SELECT id, name FROM bancas');
    resBancas.rows.forEach(r => bancasMap[r.name] = r.id);

    // 3. Add more questions
    const questions = [
      {
        subject_id: subjectsMap["Direito Civil"],
        banca_id: bancasMap["FGV"],
        career_id: careersMap["Tribunal de Justiça (TJ)"],
        text: "Sobre a personalidade e a capacidade no Direito Civil brasileiro, assinale a afirmativa correta:",
        options: JSON.stringify([
          "A personalidade civil da pessoa começa do nascimento com vida; mas a lei põe a salvo, desde a concepção, os direitos do nascituro.",
          "São absolutamente incapazes de exercer pessoalmente os atos da vida civil os menores de 18 anos.",
          "A emancipação por concessão dos pais requer instrumento público, mas depende de homologação judicial.",
          "A existência da pessoa natural termina com a morte real, não admitindo o direito brasileiro a morte presumida."
        ]),
        correct_option: 0,
        explanation: "Art. 2º do Código Civil: A personalidade civil da pessoa começa do nascimento com vida; mas a lei põe a salvo, desde a concepção, os direitos do nascituro.",
        difficulty: "Fácil"
      },
      {
        subject_id: subjectsMap["Direito Constitucional"],
        banca_id: bancasMap["CESPE/Cebraspe"],
        career_id: careersMap["Carreira Jurídica"],
        text: "A respeito dos direitos e garantias fundamentais, julgue o item a seguir. O mandado de segurança coletivo pode ser impetrado por partido político com representação no Congresso Nacional.",
        options: JSON.stringify(["Certo", "Errado"]),
        correct_option: 0,
        explanation: "Art. 5º, LXX, 'a' da CF/88.",
        difficulty: "Fácil"
      },
      {
        subject_id: subjectsMap["História do Acre"],
        banca_id: bancasMap["IBFC"],
        career_id: careersMap["Polícia Militar"],
        text: "O Tratado de Petrópolis, assinado em 1903, foi fundamental para a anexação do Acre ao Brasil. Qual país cedeu o território ao Brasil em troca de compensações financeiras e a construção de uma ferrovia?",
        options: JSON.stringify(["Peru", "Bolívia", "Paraguai", "Argentina"]),
        correct_option: 1,
        explanation: "O Tratado de Petrópolis foi assinado entre Brasil e Bolívia.",
        difficulty: "Médio"
      },
      {
        subject_id: subjectsMap["Geografia do Acre"],
        banca_id: bancasMap["IBFC"],
        career_id: careersMap["Educação"],
        text: "O estado do Acre está localizado em qual região brasileira e faz fronteira com quais países?",
        options: JSON.stringify([
          "Região Norte; fronteira com Peru e Bolívia.",
          "Região Norte; fronteira com Peru e Colômbia.",
          "Região Centro-Oeste; fronteira com Bolívia e Paraguai.",
          "Região Norte; fronteira apenas com a Bolívia."
        ]),
        correct_option: 0,
        explanation: "O Acre fica no Norte e faz fronteira com Peru e Bolívia.",
        difficulty: "Fácil"
      },
      {
        subject_id: subjectsMap["Direito Administrativo"],
        banca_id: bancasMap["FGV"],
        career_id: careersMap["Tribunal de Justiça (TJ)"],
        text: "O atributo do ato administrativo que permite à Administração Pública a execução de suas decisões por seus próprios meios, sem necessidade de prévia autorização judicial, é a:",
        options: JSON.stringify(["Presunção de legitimidade", "Imperatividade", "Autoexecutoriedade", "Tipicidade"]),
        correct_option: 2,
        explanation: "A autoexecutoriedade permite a execução direta pela administração.",
        difficulty: "Médio"
      },
      {
        subject_id: subjectsMap["História do Acre"],
        banca_id: bancasMap["IBFC"],
        career_id: careersMap["Polícia Civil"],
        text: "Quem foi o líder da Revolução Acreana que proclamou o Estado Independente do Acre pela terceira vez?",
        options: JSON.stringify(["Plácido de Castro", "Galvez", "Chico Mendes", "Barão do Rio Branco"]),
        correct_option: 0,
        explanation: "Plácido de Castro foi o principal líder militar da Revolução Acreana.",
        difficulty: "Médio"
      }
    ];

    for (const q of questions) {
      await client.query(`
        INSERT INTO questions (subject_id, banca_id, career_id, text, options, correct_option, explanation, difficulty)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [q.subject_id, q.banca_id, q.career_id, q.text, q.options, q.correct_option, q.explanation, q.difficulty]);
    }

    console.log('Dados de Direito e Acre inseridos com sucesso!');

  } catch (err) {
    console.error('Erro ao inserir dados:', err);
  } finally {
    await client.end();
    console.log('Conexão encerrada.');
  }
}

seedLawAcre();
