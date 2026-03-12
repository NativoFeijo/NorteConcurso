import pg from 'pg';
const { Client } = pg;

const connectionString = 'postgresql://postgres:h4u1qfFBhkzzwlyj@db.lmurobmqeqaerjtapubd.supabase.co:5432/postgres';

async function seedPolice() {
  const client = new Client({
    connectionString: connectionString,
  });

  try {
    console.log('Conectando ao Supabase...');
    await client.connect();
    console.log('Conectado com sucesso!');

    // 1. Add more subjects
    const newSubjects = [
      "Direito Penal", 
      "Direito Processual Penal", 
      "Legislação Extravagante", 
      "Contabilidade Geral", 
      "Estatística", 
      "Raciocínio Lógico-Matemático",
      "Arquivologia",
      "Administração Pública",
      "Ética no Serviço Público",
      "Geopolítica Brasileira",
      "História e Geografia do Acre"
    ];
    for (const s of newSubjects) {
      await client.query('INSERT INTO subjects (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [s]);
    }

    // 2. Add more careers
    const newCareers = [
      "Polícia Federal", 
      "Polícia Rodoviária Federal", 
      "Polícia Civil", 
      "Polícia Militar", 
      "Agente Penitenciário",
      "Guarda Municipal"
    ];
    for (const c of newCareers) {
      await client.query('INSERT INTO careers (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [c]);
    }

    // 3. Add more bancas
    const newBancas = ["CESPE/Cebraspe", "FGV", "VUNESP", "IBFC", "IDECAN"];
    for (const b of newBancas) {
      await client.query('INSERT INTO bancas (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [b]);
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

    // 4. Add more questions
    const questions = [
      {
        subject_id: subjectsMap["Direito Penal"],
        banca_id: bancasMap["CESPE/Cebraspe"],
        career_id: careersMap["Polícia Federal"],
        text: "No que se refere aos crimes contra a administração pública, assinale a opção correta. O crime de peculato-apropriação configura-se quando o funcionário público se apropria de dinheiro, valor ou qualquer outro bem móvel, público ou particular, de que tem a posse em razão do cargo.",
        options: JSON.stringify(["Certo", "Errado"]),
        correct_option: 0,
        explanation: "O peculato-apropriação (art. 312, caput, primeira parte, do CP) ocorre quando o funcionário se apropria de bem de que tem a posse em razão do cargo.",
        difficulty: "Médio"
      },
      {
        subject_id: subjectsMap["Direito Processual Penal"],
        banca_id: bancasMap["CESPE/Cebraspe"],
        career_id: careersMap["Polícia Rodoviária Federal"],
        text: "A respeito do inquérito policial, julgue o item a seguir. O inquérito policial é um procedimento administrativo informativo, destinado a apurar a existência de infração penal e a sua autoria, a fim de que o titular da ação penal possa ingressar em juízo.",
        options: JSON.stringify(["Certo", "Errado"]),
        correct_option: 0,
        explanation: "Definição clássica de inquérito policial como procedimento administrativo informativo.",
        difficulty: "Fácil"
      },
      {
        subject_id: subjectsMap["Contabilidade Geral"],
        banca_id: bancasMap["CESPE/Cebraspe"],
        career_id: careersMap["Polícia Federal"],
        text: "Com relação aos conceitos, objetivos e finalidades da contabilidade, julgue o item subsequente. O principal objetivo da contabilidade é fornecer informações úteis sobre o patrimônio da entidade para a tomada de decisões por parte dos usuários interessados.",
        options: JSON.stringify(["Certo", "Errado"]),
        correct_option: 0,
        explanation: "O objetivo da contabilidade é fornecer informações para a tomada de decisão.",
        difficulty: "Médio"
      },
      {
        subject_id: subjectsMap["Legislação Extravagante"],
        banca_id: bancasMap["FGV"],
        career_id: careersMap["Polícia Civil"],
        text: "De acordo com a Lei nº 11.343/2006 (Lei de Drogas), aquele que adquire, guarda, tiver em depósito, transporta ou traz consigo, para consumo pessoal, drogas sem autorização ou em desacordo com determinação legal ou regulamentar será submetido às seguintes penas, EXCETO:",
        options: JSON.stringify(["Advertência sobre os efeitos das drogas", "Prestação de serviços à comunidade", "Medida educativa de comparecimento a programa ou curso educativo", "Pena de reclusão de 1 a 3 anos"]),
        correct_option: 3,
        explanation: "O art. 28 da Lei de Drogas não prevê pena privativa de liberdade (reclusão ou detenção) para o consumo pessoal.",
        difficulty: "Médio"
      }
    ];

    for (const q of questions) {
      await client.query(`
        INSERT INTO questions (subject_id, banca_id, career_id, text, options, correct_option, explanation, difficulty)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `, [q.subject_id, q.banca_id, q.career_id, q.text, q.options, q.correct_option, q.explanation, q.difficulty]);
    }

    console.log('Dados de carreiras policiais e novas disciplinas inseridos com sucesso!');

  } catch (err) {
    console.error('Erro ao inserir dados:', err);
  } finally {
    await client.end();
    console.log('Conexão encerrada.');
  }
}

seedPolice();
