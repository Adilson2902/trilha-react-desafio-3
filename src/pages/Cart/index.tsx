import React, { useState } from 'react';
import {
  MdDelete,
  MdAddCircleOutline,
  MdRemoveCircleOutline,
} from 'react-icons/md';
import { formatPrice } from '../../util/format';

import { useCart } from '../../hooks/useCart';
import { Container, ProductTable, Total } from './styles';

interface Product {
  id: number;
  title: string;
  price: number;
  image: string;
  amount: number;
}

const Cart = (): JSX.Element => {
  const { cart, removeProduct, updateProductAmount } = useCart();

  const [review, setReview] = useState(false);
  const cartFormatted = cart.map((product: Product) => ({
     ...product,
     priceFormatted: formatPrice(product.price),
     subTotal: formatPrice(product.price * product.amount)
  }))
  const total =
    formatPrice(
      cart.reduce((sumTotal, product) => {
        return sumTotal + product.price * product.amount
      }, 0)
    )

  function handleProductIncrement(product: Product) {
    updateProductAmount({productId: product.id, amount: product.amount + 1});
  }

  function handleProductDecrement(product: Product) {
    updateProductAmount({productId: product.id, amount: product.amount - 1});
  }

  function handleRemoveProduct(productId: number) {
    removeProduct(productId);
  }

  if (cart.length === 0) return (
    <Container>
      <h1>Seu carrinho está vazio</h1>
      <p>Escolha um modelo na loja para começar.</p>
      <a href="/">Ver produtos</a>
    </Container>
  );

  return (
    <Container>
      <h1>Meu carrinho</h1>
      <ProductTable>
        <thead>
          <tr>
            <th aria-label="Imagem do produto" />
            <th>PRODUTO</th>
            <th>QTD</th>
            <th>SUBTOTAL</th>
            <th aria-label="Remoção" />
          </tr>
        </thead>
        <tbody>

          {
            cartFormatted.map((product) => (
              <tr key={product.id} data-testid="product">
              <td>
                <img src={product.image} alt={product.title} />
              </td>
              <td>
                <strong>{product.title}</strong>
                <span>{product.priceFormatted}</span>
              </td>
              <td>
                <div>
                  <button
                    type="button"
                    aria-label={`Diminuir ${product.title}`} data-testid="decrement-product"
                  disabled={product.amount <= 1}
                  onClick={() => handleProductDecrement(product)}
                  >
                    <MdRemoveCircleOutline size={20} />
                  </button>
                  <input
                    type="text"
                    aria-label={`Quantidade de ${product.title}`} data-testid="product-amount"
                    readOnly
                    value={product.amount}
                  />
                  <button
                    type="button"
                    aria-label={`Aumentar ${product.title}`} data-testid="increment-product"
                    onClick={() => handleProductIncrement(product)}
                  >
                    <MdAddCircleOutline size={20} />
                  </button>
                </div>
              </td>
              <td>
                <strong>{product.subTotal}</strong>
              </td>
              <td>
                <button
                  type="button"
                  aria-label={`Remover ${product.title}`} data-testid="remove-product"
                  onClick={() => handleRemoveProduct(product.id)}
                >
                  <MdDelete size={20} />
                </button>
              </td>
            </tr>
            ))
          }
        </tbody>
      </ProductTable>

      <footer>
        <button type="button" aria-expanded={review} onClick={() => setReview(open => !open)}>
          {review ? 'Fechar resumo' : 'Revisar pedido'}
        </button>

        <Total aria-live="polite">
          <span>TOTAL</span>
          <strong>{total}</strong>
        </Total>
      </footer>
      {review && <section className="review">
        <h2>Resumo do pedido</h2>
        {cartFormatted.map(item => (
          <p key={item.id}>{item.amount} × {item.title} · {item.subTotal}</p>
        ))}
        <p>Loja de demonstração. Nenhuma compra será registrada.</p>
        <a href="/">Continuar comprando</a>
      </section>}
    </Container>
  );
};

export default Cart;
