# Carrinho com controle de estoque

**React · TypeScript · Jest**

Desafio da trilha React do Ignite. O hook de carrinho compartilha quantidades e alterações de produtos entre a vitrine, o cabeçalho e a página do pedido.

## Por onde começar

- [src/hooks/useCart.tsx](./src/hooks/useCart.tsx)
- [src/pages/Cart/index.tsx](./src/pages/Cart/index.tsx)
- [src/__tests__/hooks/useCart.spec.tsx](./src/__tests__/hooks/useCart.spec.tsx)
- [server.json](./server.json)

## Execução local

```bash
yarn install
yarn server
# Em outro terminal
yarn start
```

## Como conferir

Adicione um produto e altere a quantidade até o limite do estoque de exemplo. Compare o total e o contador do cabeçalho. Execute `yarn test` para inspecionar os cenários do hook e das telas.
