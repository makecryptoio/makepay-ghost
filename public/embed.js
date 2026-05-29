(function () {
  function relayBaseUrl() {
    var script = document.currentScript || document.querySelector('script[data-makepay-relay]');
    return (script && script.getAttribute('data-makepay-relay') || '').replace(/\/+$/, '');
  }

  async function checkout(productId, metadata) {
    var response = await fetch(relayBaseUrl() + '/checkout', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ productId: productId, metadata: metadata || {} })
    });
    var body = await response.json();
    if (!response.ok) throw new Error(body.error || 'MakePay checkout failed.');
    return body;
  }

  document.addEventListener('click', async function (event) {
    var button = event.target.closest('[data-makepay-product]');
    if (!button) return;
    event.preventDefault();
    button.disabled = true;
    try {
      var result = await checkout(button.getAttribute('data-makepay-product'), {
        sourceUrl: window.location.href,
        postId: button.getAttribute('data-ghost-post-id') || undefined
      });
      window.location.href = result.url;
    } catch (error) {
      button.disabled = false;
      window.dispatchEvent(new CustomEvent('makepay:error', { detail: error }));
      console.error(error);
    }
  });
}());

