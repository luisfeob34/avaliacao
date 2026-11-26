# Cadastro de Cursos – Avaliação Prática de DevOps (Prova C)

## Integrantes
- Luis Felipe Scacabarozi Vasconcellos – RA 26001939

## Arquitetura
- **VM1** (`192.168.122.92`) – Nginx em Docker servindo `index.html` (formulário) e `listar.html` (link "Listar todos os cursos").
- **VM2** (`192.168.122.221`) – API REST Node.js (Express) + MySQL, ambos em Docker (docker-compose).
- **OpenTofu** (provider libvirt) provisiona as 2 VMs, **cloud-init** instala o Docker, **Ansible** implanta os serviços.
- A VM1 consome a API da VM2 via HTTP; os dados ficam persistidos no MySQL.

## Rotas da API (VM2, porta 3000)
| Método | Rota | Descrição |
|---|---|---|
| POST | `/curso` | Recebe `nome`, `instrutor`, `preco` (decimal), `vagas` (inteiro) e grava no MySQL |
| GET | `/cursos` | Retorna todos os cursos em JSON |

CORS configurado para a origem da VM1 (`http://192.168.122.92`), métodos GET/POST e preflight OPTIONS.

## Pré-requisitos (host)
- OpenTofu, Ansible, libvirt/KVM (rede `default` ativa) e `genisoimage`
- Chave SSH: `ssh-keygen -t rsa -N "" -f ~/.ssh/id_rsa`

## Como executar
```bash
# 1. Provisionar as VMs
cd iac
tofu init
tofu apply -auto-approve
# anote vm1_ip e vm2_ip exibidos no final

# 2. Colocar os IPs em ansible/inventory

# 3. Implantar
cd ../ansible
ansible-playbook -i inventory playbook.yml
```

## Acesso
- Aplicação web: http://192.168.122.92
- API: http://192.168.122.221:3000/cursos

## Teste rápido da API
```bash
curl -X POST http://192.168.122.221:3000/curso -H "Content-Type: application/json" \
  -d '{"nome":"DevOps","instrutor":"Maria","preco":199.90,"vagas":30}'
curl http://192.168.122.221:3000/cursos
```

## Observação
Foi usada a imagem `mysql:5.7`, porque a `mysql:8.0` exige CPU x86-64-v2, que o modelo de CPU padrão do libvirt não oferece.