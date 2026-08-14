const products = [
  { name: 'Minimal Desk Lamp', price: 42 },
  { name: 'Canvas Tote', price: 18 }
]

export function App(): React.JSX.Element {
  const total = products.reduce((sum, product) => sum + product.price, 0)
  return (
    <main>
      <p className="eyebrow">DEMO SHOP</p>
      <h1>Everyday objects, thoughtfully made.</h1>
      <section className="products">
        {products.map((product) => <article key={product.name}><h2>{product.name}</h2><p>${product.price}</p><button>Add to cart</button></article>)}
      </section>
      <aside className="checkout-summary"><span>Cart total</span><strong>${total}</strong></aside>
    </main>
  )
}
