# Gym Axis

Protótipo local de administração de academia com Java 21, Spring Boot, React, Vite e H2. Inclui cadastro, busca, edição e exclusão de alunos, frequência, aulas, atividades, pagamentos, planos e registros de acesso.

## Executar localmente

Pré-requisitos: JDK 21, Maven 3.9+ e Node.js 22.12+ com npm.

Em um terminal:

```sh
cd backend
mvn spring-boot:run
```

Em outro terminal, a partir da raiz do repositório:

```sh
cd frontend
npm install
npm run dev
```

Abra http://127.0.0.1:5173. O Vite encaminha /api ao backend na porta 8080. O banco começa vazio e grava os dados em backend/data quando iniciado pelos comandos acima. Use registros fictícios.

## Estrutura

- backend: API REST e armazenamento local em H2.
- frontend: interface React com um formulário e tabela por módulo.
- A API oferece GET e POST em /api/records/{modulo}, e PUT e DELETE em /api/records/{modulo}/{id}. Módulos: students, attendance, classes, activities, payments, plans e access.

Os registros são independentes nesta versão. Planos e alunos aparecem como texto livre nas telas relacionadas. Pagamentos e acesso são registros manuais. Para uma versão operacional, faltam autenticação, permissões, vínculos entre cadastros e integrações de pagamento ou catraca.
