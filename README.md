# Cadastro de Cursos – Avaliação Prática de DevOps (Prova C)

## Integrantes
- NOME COMPLETO 1 – RA
- NOME COMPLETO 2 – RA
- NOME COMPLETO 3 – RA

## Arquitetura
- **VM1** – Nginx em Docker servindo `index.html` (formulário) e `listar.html` (link "Listar todos os cursos").
- **VM2** – API REST Node.js (Express) + MySQL, ambos em Docker (docker-compose).
- **OpenTofu** provisiona as 2 VMs, **cloud-init** instala o Docker, **Ansible** implanta os serviços.

## Rotas da API (VM2, porta 3000)
| Método | Rota | Descrição |
|---|---|---|
| POST | `/curso` | Recebe `nome`, `instrutor`, `preco` (decimal), `vagas` (inteiro) e grava no MySQL |
| GET | `/cursos` | Retorna todos os cursos em JSON |

CORS configurado para a origem da VM1 (`http://IP_VM1`), métodos GET/POST e preflight OPTIONS.

## Como executar
```bash
# 1. Provisionar as VMs
cd iac
tofu init
tofu apply -auto-approve
# anote vm1_ip e vm2_ip

# 2. Colocar os IPs em ansible/inventory (substituir VM1_IP_AQUI e VM2_IP_AQUI)
#    e ajustar o caminho da chave SSH

# 3. Implantar
cd ../ansible
ansible-playbook -i inventory playbook.yml
```

## Acesso
- Aplicação web: `http://IP_DA_VM1`
- API: `http://IP_DA_VM2:3000/cursos`

## Teste rápido da API
```bash
curl -X POST http://IP_DA_VM2:3000/curso -H "Content-Type: application/json" \
  -d '{"nome":"DevOps","instrutor":"Maria","preco":199.90,"vagas":30}'
curl http://IP_DA_VM2:3000/cursos
```
