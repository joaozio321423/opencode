# Pulo Roxo Online

Jogo web com salas e sincronizacao em tempo real.

## Executar localmente

```bash
cd pulo-roxo
npm install
npm start
```

Abra `http://localhost:3000`.

## Publicar gratuitamente

O **Render Free** e a melhor opcao simples para este projeto: hospeda o servidor WebSocket e os arquivos estaticos no mesmo dominio.

1. Crie o repositorio no GitHub e envie a pasta `pulo-roxo`.
2. Entre em `https://dashboard.render.com`.
3. Clique em **New > Blueprint** e selecione o repositorio.
4. Confirme o plano Free.

O plano Free pode dormir apos inatividade e levar cerca de 30 segundos para acordar. Para manter WebSockets ligados o tempo inteiro, seria necessario um plano pago.
