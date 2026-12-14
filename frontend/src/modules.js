export const modules = {
  students: { label: 'Alunos', fields: [['name', 'Nome'], ['plan', 'Plano'], ['status', 'Situação', ['Ativo', 'Inativo']]] },
  attendance: { label: 'Frequência', fields: [['student', 'Aluno'], ['date', 'Data', 'date'], ['activity', 'Atividade']] },
  classes: { label: 'Aulas', fields: [['name', 'Aula'], ['date', 'Data', 'date'], ['time', 'Horário', 'time'], ['instructor', 'Instrutor']] },
  activities: { label: 'Atividades', fields: [['name', 'Atividade'], ['description', 'Descrição']] },
  payments: { label: 'Pagamentos', fields: [['student', 'Aluno'], ['amount', 'Valor (R$)', 'number'], ['date', 'Data', 'date'], ['status', 'Situação', ['Pendente', 'Pago']]] },
  plans: { label: 'Planos', fields: [['name', 'Plano'], ['amount', 'Valor (R$)', 'number'], ['duration', 'Duração']] },
  access: { label: 'Acesso', fields: [['student', 'Aluno'], ['date', 'Data', 'date'], ['time', 'Horário', 'time'], ['result', 'Resultado', ['Liberado', 'Negado']]] }
};