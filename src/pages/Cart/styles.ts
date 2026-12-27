import styled from 'styled-components';
import { darken, lighten } from 'polished';

export const Container = styled.div`
  padding: clamp(12px, 3vw, 30px);
  h1, h2 { color: #302952; margin-bottom: 12px; }
  p { margin: 12px 0; line-height: 1.5; overflow-wrap: anywhere; }
  a { color: #55379f; font-weight: 700; }
  .review { margin-top: 22px; border-top: 1px solid #d7d3e1; padding: 20px 0 0; }
  @media(max-width: 700px) {
    footer { flex-direction: column-reverse; gap: 16px; }
    footer strong { overflow-wrap: anywhere; }
  }
  background: #fff;
  border-radius: 4px;

  footer {
    margin-top: 30px;
    display: flex;
    justify-content: space-between;
    align-items: center;

    button {
      background: #7159c1;
      color: #fff;
      border: 0;
      border-radius: 4px;
      padding: 12px 20px;
      font-weight: bold;
      text-transform: uppercase;
      transition: background 0.2s;

      &:hover {
        background: ${darken(0.06, '#7159c1')};
      }
    }
  }
`;

export const ProductTable = styled.table`
  width: 100%;

  button { min-height: 44px; min-width: 44px; }
  @media(max-width: 700px) {
    &, tbody { display: block; }
    thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    tbody tr { display: grid; grid-template-columns: 64px minmax(0, 1fr) 44px; align-items: center; gap: 10px; border-bottom: 1px solid #ddd; padding: 14px 0; }
    && tbody td { padding: 0; border: 0; overflow-wrap: anywhere; }
    tbody td:nth-child(5) { grid-column: 3; grid-row: 1; }
    tbody td:nth-child(3), tbody td:nth-child(4) { grid-column: 1 / -1; }
    tbody td:nth-child(4) strong::before { content: "Subtotal · "; }
    tbody img { width: 100%; height: auto; }
  }
  thead th {
    color: #635f72;
    text-align: left;
    padding: 12px;
  }

  tbody td {
    padding: 12px;
    border-bottom: 1px solid #eee;
  }

  img {
    height: 100px;
  }

  strong {
    color: #333;
    display: block;
  }

  span {
    display: block;
    margin-top: 5px;
    font-size: 18px;
    font-weight: bold;
  }

  div {
    display: flex;
    align-items: center;

    input {
      border: 1px solid #ddd;
      border-radius: 4px;
      color: #666;
      padding: 6px;
      width: 50px;
    }
  }

  button {
    background: none;
    border: 0;
    padding: 6px;

    svg {
      color: #7159c1;
      transition: color 0.2s;
    }

    &:hover {
      svg {
        color: ${darken(0.06, '#7159c1')};
      }
    }

    &:disabled {
      svg {
        color: ${lighten(0.25, '#7159c1')};
        cursor: not-allowed;
      }
    }
  }
`;

export const Total = styled.div`
  display: flex;
  align-items: baseline;

  span {
    color: #635f72;
    font-weight: bold;
  }

  strong {
    font-size: 28px;
    margin-left: 5px;
  }
`;
