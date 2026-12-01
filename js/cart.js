// Two fridges: localStorage AND window.name. If one is locked or forgets, the other one remembers.
function readCart() {
    var fromStorage = null;
    try {
        fromStorage = JSON.parse(localStorage.getItem('cart'));
    } catch (error) {}
    if (fromStorage && Object.keys(fromStorage).length > 0) {
        return fromStorage;
    }
    try {
        return JSON.parse(window.name) || {};
    } catch (error) {
        return {};
    }
}

function writeCart(cart) {
    try {
        localStorage.setItem('cart', JSON.stringify(cart));
    } catch (error) {}
    window.name = JSON.stringify(cart);
    showCount();
}

function showCount() {
    var cart = readCart();
    var total = 0;
    for (var id in cart) {
        total = total + cart[id].qty;
    }
    var badge = document.getElementById('cart-count');
    if (badge) {
        badge.textContent = total || '';
    }
}

function money(number) {
    return number.toFixed(2) + ' TND';
}

function subtotal() {
    var cart = readCart();
    var sum = 0;
    for (var id in cart) {
        sum = sum + cart[id].price * cart[id].qty;
    }
    return sum;
}

// 7 means standard delivery. Why 7? Because I said so. Free above 100 TND.
function shipping(sub, mode) {
    if (mode == 7 && sub >= 100) {
        return 0;
    }
    return Number(mode);
}

function addToCart(button) {
    var cart = readCart();
    var id = button.dataset.id;
    var stock = Number(button.dataset.stock);

    var quantity = 1;
    var card = button.closest('.prod');
    if (card) {
        quantity = parseInt(card.querySelector('.qty').value) || 1;
    }

    var alreadyInCart = cart[id] ? cart[id].qty : 0;
    cart[id] = {
        name: button.dataset.name,
        price: Number(button.dataset.price),
        img: button.dataset.img,
        stock: stock,
        qty: Math.min(alreadyInCart + quantity, stock)
    };
    writeCart(cart);

    var message = document.createElement('div');
    message.className = 'toast';
    message.textContent = button.dataset.name + ' added to cart';
    document.body.appendChild(message);
    setTimeout(function () {
        message.remove();
    }, 1500);
}

// Wall of text incoming. Yes, it is ugly. No, there is no shortcut. Good luck.
function drawCart() {
    var box = document.getElementById('cart');
    var cart = readCart();
    var ids = Object.keys(cart);

    if (ids.length == 0) {
        box.innerHTML = '<p class="empty">Your cart is empty. <a href="produits.html">Discover our products</a></p>';
        return;
    }

    var html = '';
    for (var i = 0; i < ids.length; i++) {
        var id = ids[i];
        var item = cart[id];
        html += `
            <div class="cart-row">
                <img src="${item.img}" alt="${item.name}">
                <strong>${item.name}</strong>
                <span>${money(item.price)}</span>
                <input type="number" class="qty" min="1" max="${item.stock}" value="${item.qty}"
                       onchange="changeQty('${id}', this.value)">
                <strong>${money(item.price * item.qty)}</strong>
                <button class="btn danger" onclick="removeItem('${id}')">Remove</button>
            </div>`;
    }

    var sub = subtotal();
    var ship = shipping(sub, 7);
    html += `
        <div class="summary">
            <p><span>Subtotal</span><span>${money(sub)}</span></p>
            <p><span>Shipping (standard)</span><span>${money(ship)}</span></p>
            <p class="total"><span>Total</span><span>${money(sub + ship)}</span></p>
            <a class="btn" href="commande.html">Proceed to checkout</a>
        </div>`;
    box.innerHTML = html;
}

function changeQty(id, value) {
    var cart = readCart();
    var qty = parseInt(value) || 1;
    cart[id].qty = Math.min(Math.max(qty, 1), cart[id].stock);
    writeCart(cart);
    drawCart();
}

function removeItem(id) {
    var cart = readCart();
    delete cart[id];
    writeCart(cart);
    drawCart();
}

function drawSummary() {
    var cart = readCart();
    var ids = Object.keys(cart);

    if (ids.length == 0) {
        document.getElementById('wrap').innerHTML = '<p class="empty">Your cart is empty. <a href="produits.html">Shop now</a></p>';
        return;
    }

    var mode = document.querySelector('input[name="delivery"]:checked').value;
    var sub = subtotal();
    var ship = shipping(sub, mode);

    var html = '<h2>Summary</h2>';
    for (var i = 0; i < ids.length; i++) {
        var item = cart[ids[i]];
        html += '<p><span>' + item.name + ' × ' + item.qty + '</span><span>' + money(item.price * item.qty) + '</span></p>';
    }
    html += '<p><span>Subtotal</span><span>' + money(sub) + '</span></p>';
    html += '<p><span>Shipping</span><span>' + money(ship) + '</span></p>';
    html += '<p class="total"><span>Total</span><span>' + money(sub + ship) + '</span></p>';
    document.getElementById('sum').innerHTML = html;
}

// The order number is 100% random. Just like my sleep schedule.
function showThanks() {
    var params = new URLSearchParams(location.search);
    document.getElementById('who').textContent = (params.get('name') || '').split(' ')[0];
    document.getElementById('mail').textContent = params.get('email') || 'your email';
    document.getElementById('num').textContent = 'PF-' + Date.now().toString().slice(-6);
    writeCart({});
}

showCount();
if (document.getElementById('cart')) drawCart();
if (document.getElementById('sum')) drawSummary();
if (document.getElementById('who')) showThanks();
