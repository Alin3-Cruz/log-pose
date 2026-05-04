# Testes de Performance — JMeter

Plano: `log-pose.jmx`. Usa **Apache JMeter 5.6+**.

## Cenários
| Cenário                  | VUs | Ramp-up | Duração | Endpoint                   | Critério |
|--------------------------|-----|---------|---------|----------------------------|----------|
| Login (carga normal)     | 10  | 10 s    | 60 s    | POST /api/auth/login       | p95 < 400 ms, erro < 1 % |
| Listar episódios         | 50  | 30 s    | 60 s    | GET  /api/episodes         | p95 < 300 ms, erro < 1 % |
| Criação de episódios     | 20  | 20 s    | 60 s    | POST /api/episodes         | p95 < 500 ms, erro < 1 % |

## Pré-requisitos
1. API rodando em `http://localhost:3000`.
2. Pelo menos 1 usuário pré-cadastrado:
   ```bash
   curl -X POST localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"Perf","email":"perf@test.com","password":"Senha@123"}'
   ```
3. Variáveis configuráveis pelo `User Defined Variables` no plano:
   - `HOST` (default `localhost`)
   - `PORT` (default `3000`)
   - `EMAIL` (default `perf@test.com`)
   - `PASSWORD` (default `Senha@123`)

## Como rodar
```bash
# headless + relatório HTML
jmeter -n -t log-pose.jmx \
  -l results.jtl \
  -e -o report/

# abrir GUI (apenas para edição)
jmeter -t log-pose.jmx
```

## Métricas-alvo (baseline v1.0)
- **Throughput**: ≥ 200 req/s no `/api/episodes`.
- **Latência p95**: < 300 ms no `/api/episodes`.
- **Erro**: < 1 % por thread group.
- **CPU/RAM** do processo Node: monitorar fora do JMeter (`top`, `htop`).

## Relatório
Após execução, abrir `report/index.html` no navegador. Anexar o HTML zipado nos releases do GitHub.
