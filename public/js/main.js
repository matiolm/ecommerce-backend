const socket = io();

socket.on('updateProducts', (product) => {
  console.log('Nuevo producto agregado en tiempo real:', product);
});

socket.on('productDeleted', (id) => {
  console.log('Producto eliminado en tiempo real:', id);
  const el = document.getElementById(`product-${id}`);
  if (el) el.remove();
});
