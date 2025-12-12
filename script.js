// Global state management
const AppState = {
    cart: [],
    orders: JSON.parse(localStorage.getItem('orders') || '[]'),
    menuItems: JSON.parse(localStorage.getItem('menuItems') || '[]'),
    isAdmin: false,
    adminUsername: 'admin',
    adminPassword: 'C@fe-2024!'
};

// Initialize default menu items if empty
if (AppState.menuItems.length === 0) {
    AppState.menuItems = [
        {
            id: 1,
            name: 'Creeper Burger',
            description: 'Explosively delicious burger with special sauce',
            price: 12.99,
            category: 'food',
            emoji: '🍔'
        },
        {
            id: 2,
            name: 'Diamond Steak',
            description: 'Premium steak cooked to perfection',
            price: 24.99,
            category: 'food',
            emoji: '🥩'
        },
        {
            id: 3,
            name: 'Golden Apple Pie',
            description: 'Sweet apple pie with golden crust',
            price: 8.99,
            category: 'desserts',
            emoji: '🥧'
        },
        {
            id: 4,
            name: 'Potion of Health',
            description: 'Refreshing health potion drink',
            price: 5.99,
            category: 'drinks',
            emoji: '🧪'
        },
        {
            id: 5,
            name: 'Minecraft Pizza',
            description: 'Square pizza with blocky toppings',
            price: 15.99,
            category: 'food',
            emoji: '🍕'
        },
        {
            id: 6,
            name: 'Redstone Energy Drink',
            description: 'Energizing drink to power your adventures',
            price: 4.99,
            category: 'drinks',
            emoji: '⚡'
        },
        {
            id: 7,
            name: 'Cake Block',
            description: 'Delicious Minecraft-themed cake',
            price: 9.99,
            category: 'desserts',
            emoji: '🎂'
        },
        {
            id: 8,
            name: 'Iron Ingot Fries',
            description: 'Crispy golden fries served hot',
            price: 6.99,
            category: 'food',
            emoji: '🍟'
        }
    ];
    saveMenuItems();
}

// Token generation function - generates sequential tokens from MC-0 to MC-100
function generateToken() {
    // Get the last used token number from localStorage
    let lastTokenNum = parseInt(localStorage.getItem('lastTokenNum') || '-1');
    
    // Increment and cycle through 0-100
    lastTokenNum = (lastTokenNum + 1) % 101;
    
    // Save the new token number
    localStorage.setItem('lastTokenNum', lastTokenNum.toString());
    
    return `MC-${lastTokenNum}`;
}

// Save functions
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(AppState.cart));
}

function saveOrders() {
    localStorage.setItem('orders', JSON.stringify(AppState.orders));
}

function saveMenuItems() {
    localStorage.setItem('menuItems', JSON.stringify(AppState.menuItems));
}

// Load cart from localStorage
function loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        AppState.cart = JSON.parse(savedCart);
    }
}

// Migrate existing orders to have tokens
function migrateOrdersWithTokens() {
    let needsSave = false;
    AppState.orders.forEach(order => {
        if (!order.token) {
            order.token = generateToken();
            needsSave = true;
        }
    });
    if (needsSave) {
        saveOrders();
    }
}

// Notification Functions
function requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}

function showBrowserNotification(title, message) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, {
            body: message,
            icon: '🍽️',
            badge: '🍽️',
            tag: 'order-notification'
        });
    }
}

// Menu Page Functions
function initMenuPage() {
    // Request notification permission on page load
    requestNotificationPermission();
    if (document.getElementById('menuGrid')) {
        migrateOrdersWithTokens();
        loadCart();
        renderMenu();
        renderCart();
        setupMenuEventListeners();
    }
}

function setupMenuEventListeners() {
    // Category filter buttons
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            const category = e.target.dataset.category;
            renderMenu(category);
        });
    });

    // Checkout button
    const checkoutBtn = document.getElementById('checkoutBtn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', openCheckoutModal);
    }

    // Checkout form
    const checkoutForm = document.getElementById('checkoutForm');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', handleCheckout);
    }

    // Token search button
    const searchTokenBtn = document.getElementById('searchTokenBtn');
    if (searchTokenBtn) {
        searchTokenBtn.addEventListener('click', searchOrderByToken);
    }

    // Token input enter key
    const tokenInput = document.getElementById('tokenInput');
    if (tokenInput) {
        tokenInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                searchOrderByToken();
            }
        });
    }

    // Modal close buttons
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });

    // Close modal on outside click
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

function renderMenu(category = 'all') {
    const menuGrid = document.getElementById('menuGrid');
    if (!menuGrid) return;

    const filteredItems = category === 'all' 
        ? AppState.menuItems 
        : AppState.menuItems.filter(item => item.category === category);

    menuGrid.innerHTML = filteredItems.map(item => {
        const imageHtml = (item.image && item.image.trim() !== '') 
            ? `<img class="menu-item-image" src="${item.image}" alt="${item.name}" style="width:100%;height:140px;object-fit:cover;border-radius:8px;margin-bottom:8px;" onerror="this.style.display='none';">`
            : '';
        return `
        <div class="menu-item" data-id="${item.id}">
            ${imageHtml}
            <div class="menu-item-emoji">${item.emoji}</div>
            <div class="menu-item-name">${item.name}</div>
            <div class="menu-item-description">${item.description}</div>
            <div class="menu-item-price">$${item.price.toFixed(2)}</div>
            <button class="minecraft-btn primary add-to-cart-btn" onclick="addToCart(${item.id})">
                Add to Cart
            </button>
        </div>
        `;
    }).join('');
}

function addToCart(itemId) {
    const item = AppState.menuItems.find(i => i.id === itemId);
    if (!item) return;

    const existingItem = AppState.cart.find(i => i.id === itemId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        AppState.cart.push({ ...item, quantity: 1 });
    }

    saveCart();
    renderCart();
}

function removeFromCart(itemId) {
    AppState.cart = AppState.cart.filter(item => item.id !== itemId);
    saveCart();
    renderCart();
}

function updateQuantity(itemId, change) {
    const item = AppState.cart.find(i => i.id === itemId);
    if (!item) return;

    item.quantity += change;
    if (item.quantity <= 0) {
        removeFromCart(itemId);
    } else {
        saveCart();
        renderCart();
    }
}

function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');

    if (!cartItems) return;

    if (AppState.cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        if (cartTotal) cartTotal.textContent = '$0.00';
        if (checkoutBtn) checkoutBtn.disabled = true;
        return;
    }

    const total = AppState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    cartItems.innerHTML = AppState.cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.emoji} ${item.name}</div>
                <div class="cart-item-price">$${item.price.toFixed(2)} each</div>
            </div>
            <div class="cart-item-controls">
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                <span class="cart-item-quantity">${item.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                <button class="remove-item-btn" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        </div>
    `).join('');

    if (cartTotal) cartTotal.textContent = `$${total.toFixed(2)}`;
    if (checkoutBtn) checkoutBtn.disabled = false;
}

function openCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    const orderSummary = document.getElementById('orderSummary');
    
    if (!modal || !orderSummary) return;

    const total = AppState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    orderSummary.innerHTML = `
        <h3>Order Summary:</h3>
        ${AppState.cart.map(item => `
            <div style="display: flex; justify-content: space-between; margin: 5px 0;">
                <span>${item.emoji} ${item.name} x${item.quantity}</span>
                <span>$${(item.price * item.quantity).toFixed(2)}</span>
            </div>
        `).join('')}
        <div style="display: flex; justify-content: space-between; margin-top: 10px; font-weight: bold; border-top: 2px solid #654321; padding-top: 10px;">
            <span>Total:</span>
            <span>$${total.toFixed(2)}</span>
        </div>
    `;

    modal.style.display = 'block';
}

function handleCheckout(e) {
    e.preventDefault();
    
    const name = document.getElementById('customerName').value;
    const phone = document.getElementById('customerPhone').value;

    const total = AppState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Generate unique token for the order
    const token = generateToken();
    
    const order = {
        id: Date.now(),
        token: token,
        customerName: name,
        customerPhone: phone,
        items: AppState.cart.map(item => ({
            id: item.id,
            name: item.name,
            emoji: item.emoji,
            price: item.price,
            quantity: item.quantity
        })),
        total: total,
        status: 'pending',
        notificationSent: false,
        date: new Date().toISOString()
    };

    AppState.orders.push(order);
    saveOrders();

    AppState.cart = [];
    saveCart();
    renderCart();

    document.getElementById('checkoutModal').style.display = 'none';
    document.getElementById('checkoutForm').reset();

    // Show confirmation with token
    const orderModal = document.getElementById('orderModal');
    const orderConfirmation = document.getElementById('orderConfirmation');
    const orderTokenDisplay = document.getElementById('orderTokenDisplay');
    if (orderModal && orderConfirmation) {
        orderConfirmation.textContent = `Thank you, ${name}! Your order has been placed. Total: $${total.toFixed(2)}`;
        if (orderTokenDisplay) {
            orderTokenDisplay.innerHTML = `
                <div class="token-info-box">
                    <h3>🎫 Your Order Token</h3>
                    <div class="token-value">${token}</div>
                    <p class="token-hint">Save this token to track your order status!</p>
                </div>
            `;
        }
        orderModal.style.display = 'block';
    }
}

function closeOrderModal() {
    const orderModal = document.getElementById('orderModal');
    if (orderModal) {
        orderModal.style.display = 'none';
    }
}

// Token search function
function searchOrderByToken() {
    const tokenInput = document.getElementById('tokenInput');
    const tokenResult = document.getElementById('tokenResult');
    
    if (!tokenInput || !tokenResult) return;
    
    const searchToken = tokenInput.value.trim();
    
    if (!searchToken) {
        tokenResult.innerHTML = '<p class="token-error">Please enter a token to search.</p>';
        return;
    }
    
    // Normalize token format (handle MC-0, mc-0, MC-100, etc.)
    const normalizedToken = searchToken.toUpperCase();
    
    const order = AppState.orders.find(o => o.token && o.token.toUpperCase() === normalizedToken);
    
    if (!order) {
        tokenResult.innerHTML = `
            <div class="token-error-box">
                <p class="token-error">❌ Token not found!</p>
                <p>Please check your token and try again.</p>
            </div>
        `;
        return;
    }
    
    const statusColor = order.status === 'completed' ? '#4CAF50' : '#FF9800';
    const statusEmoji = order.status === 'completed' ? '✅' : '⏳';
    
    // Show notification if admin has sent notification
    if (order.notificationSent) {
        const notificationMessage = `🎉 Your order is ready to pick up! Order Token: ${order.token}`;
        
        // Show browser notification
        showBrowserNotification('Order Ready! 🍽️', notificationMessage);
    }
    
    // Build notification banner HTML if notification was sent
    const notificationBanner = order.notificationSent ? `
        <div class="notification-banner" style="background: linear-gradient(135deg, #FF9800 0%, #F57C00 100%); color: white; padding: 20px; border-radius: 8px; margin-bottom: 15px; text-align: center; font-weight: bold; box-shadow: 0 4px 12px rgba(255, 152, 0, 0.4); animation: pulse 2s infinite;">
            <div style="font-size: 32px; margin-bottom: 10px;">🎉</div>
            <div style="font-size: 22px; margin-bottom: 8px;">Your order is ready to pick up!</div>
            <div style="font-size: 16px; margin-top: 8px; opacity: 0.95;">Come pick it up from the counter</div>
            ${order.notificationSentAt ? `<div style="font-size: 12px; margin-top: 10px; opacity: 0.8;">Sent at: ${new Date(order.notificationSentAt).toLocaleString()}</div>` : ''}
        </div>
        <style>
            @keyframes pulse {
                0%, 100% { transform: scale(1); }
                50% { transform: scale(1.02); }
            }
        </style>
    ` : '';
    
    tokenResult.innerHTML = `
        ${notificationBanner}
        <div class="token-success-box">
            <h3>${statusEmoji} Order Found!</h3>
            <div class="token-order-details">
                <div class="token-order-info">
                    <div><strong>Token:</strong> <span class="token-value-small">${order.token}</span></div>
                    <div><strong>Status:</strong> <span style="color: ${statusColor}; font-weight: bold;">${order.status.toUpperCase()}</span></div>
                    <div><strong>Customer:</strong> ${order.customerName}</div>
                    <div><strong>Order Date:</strong> ${new Date(order.date).toLocaleString()}</div>
                    <div><strong>Total:</strong> $${order.total.toFixed(2)}</div>
                </div>
                <div class="token-order-items">
                    <strong>Items:</strong>
                    ${order.items.map(item => `
                        <div>${item.emoji} ${item.name} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}</div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

// Admin Page Functions
function initAdminPage() {
    if (document.getElementById('loginForm')) {
        migrateOrdersWithTokens();
        setupAdminEventListeners();
        checkAdminSession();
    }
}

function setupAdminEventListeners() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleAdminLogin);
    }

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleAdminLogout);
    }

    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tabName = e.target.dataset.tab;
            switchTab(tabName);
        });
    });

    // Add item button
    const addItemBtn = document.getElementById('addItemBtn');
    if (addItemBtn) {
        addItemBtn.addEventListener('click', () => openItemModal());
    }

    // Item form
    const itemForm = document.getElementById('itemForm');
    if (itemForm) {
        itemForm.addEventListener('submit', handleItemSave);
    }

    // Modal close
    document.querySelectorAll('.close').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modal = e.target.closest('.modal');
            if (modal) {
                modal.style.display = 'none';
            }
        });
    });

    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });
}

function checkAdminSession() {
    const isLoggedIn = sessionStorage.getItem('adminLoggedIn') === 'true';
    if (isLoggedIn) {
        showAdminPanel();
    }
}

function handleAdminLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;

    if (username === AppState.adminUsername && password === AppState.adminPassword) {
        AppState.isAdmin = true;
        sessionStorage.setItem('adminLoggedIn', 'true');
        showAdminPanel();
        document.getElementById('loginForm').reset();
    } else {
        alert('Invalid username or password!');
    }
}

function handleAdminLogout() {
    AppState.isAdmin = false;
    sessionStorage.removeItem('adminLoggedIn');
    document.getElementById('loginSection').style.display = 'block';
    document.getElementById('adminPanel').style.display = 'none';
}

function showAdminPanel() {
    document.getElementById('loginSection').style.display = 'none';
    document.getElementById('adminPanel').style.display = 'block';
    switchTab('orders');
}

function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tabName) {
            btn.classList.add('active');
        }
    });

    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });

    const activeTab = document.getElementById(`${tabName}Tab`);
    if (activeTab) {
        activeTab.classList.add('active');
    }

    // Load tab data
    if (tabName === 'orders') {
        renderOrders();
    } else if (tabName === 'menu') {
        renderAdminMenu();
    } else if (tabName === 'stats') {
        renderStats();
    }
}

function renderOrders() {
    const ordersList = document.getElementById('ordersList');
    if (!ordersList) return;

    if (AppState.orders.length === 0) {
        ordersList.innerHTML = '<p>No orders yet.</p>';
        return;
    }

    ordersList.innerHTML = AppState.orders.slice().reverse().map(order => `
        <div class="order-card">
            <div class="order-header">
                <div>
                    <span class="order-id">Order #${order.id}</span>
                    <div class="order-token-display">🎫 Token: <span class="token-value-small">${order.token || 'N/A'}</span></div>
                    <div class="order-details">
                        <div><strong>Customer:</strong> ${order.customerName}</div>
                        <div><strong>Phone:</strong> ${order.customerPhone}</div>
                        <div><strong>Date:</strong> ${new Date(order.date).toLocaleString()}</div>
                    </div>
                </div>
                <span class="order-status ${order.status}">${order.status.toUpperCase()}</span>
            </div>
            <div class="order-items">
                <strong>Items:</strong>
                ${order.items.map(item => `
                    <div>${item.emoji} ${item.name} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}</div>
                `).join('')}
            </div>
            <div class="order-total">Total: $${order.total.toFixed(2)}</div>
            <div class="order-actions">
                ${order.status === 'pending' ? `
                    <button class="minecraft-btn primary" onclick="updateOrderStatus(${order.id}, 'completed')" style="background: linear-gradient(135deg, #4CAF50 0%, #45a049 100%);">
                        ✅ Mark as Completed
                    </button>
                ` : ''}
                ${!order.notificationSent ? `
                    <button class="minecraft-btn primary" onclick="sendNotificationToCustomer(${order.id})" style="background: linear-gradient(135deg, #FF9800 0%, #F57C00 100%); margin-left: 10px;">
                        📢 Send Notification
                    </button>
                ` : `
                    <div style="color: #4CAF50; font-weight: bold; padding: 8px; background: #e8f5e9; border-radius: 4px; margin: 10px 0; display: inline-block;">
                        ✅ Notification Sent
                    </div>
                `}
                <button class="minecraft-btn secondary" onclick="deleteOrder(${order.id})" style="margin-left: 10px;">
                    Delete Order
                </button>
            </div>
        </div>
    `).join('');
}

function updateOrderStatus(orderId, status) {
    const order = AppState.orders.find(o => o.id === orderId);
    if (order) {
        order.status = status;
        saveOrders();
        renderOrders();
        renderStats();
    }
}

function sendNotificationToCustomer(orderId) {
    const order = AppState.orders.find(o => o.id === orderId);
    if (order) {
        // Mark notification as sent
        order.notificationSent = true;
        order.notificationSentAt = new Date().toISOString();
        saveOrders();
        renderOrders();
        
        // Show confirmation to admin
        alert(`📢 Notification sent!\n\nCustomer with token ${order.token} will receive a notification:\n\n"🎉 Your order is ready to pick up!"\n\nThe customer will see this notification when they search for their order token.`);
    }
}

function deleteOrder(orderId) {
    if (confirm('Are you sure you want to delete this order?')) {
        AppState.orders = AppState.orders.filter(o => o.id !== orderId);
        saveOrders();
        renderOrders();
        renderStats();
    }
}

function renderAdminMenu() {
    const menuItemsList = document.getElementById('menuItemsList');
    if (!menuItemsList) return;

    menuItemsList.innerHTML = AppState.menuItems.map(item => {
        const imageHtml = (item.image && item.image.trim() !== '') 
            ? `<img class="admin-menu-item-image" src="${item.image}" alt="${item.name}" style="width:100%;max-width:320px;height:160px;object-fit:cover;border-radius:8px;margin:8px 0;" onerror="this.style.display='none';">`
            : '';
        return `
        <div class="admin-menu-item">
            ${imageHtml}
            <div class="admin-menu-item-header">
                <div>
                    <span class="admin-menu-item-emoji">${item.emoji}</span>
                    <strong>${item.name}</strong>
                </div>
                <div class="admin-menu-item-actions">
                    <button class="minecraft-btn primary" onclick="editMenuItem(${item.id})">Edit</button>
                    <button class="minecraft-btn secondary" onclick="deleteMenuItem(${item.id})">Delete</button>
                </div>
            </div>
            <div>${item.description}</div>
            <div><strong>Category:</strong> ${item.category} | <strong>Price:</strong> $${item.price.toFixed(2)}</div>
        </div>
        `;
    }).join('');
}

function openItemModal(itemId = null) {
    const modal = document.getElementById('itemModal');
    const modalTitle = document.getElementById('modalTitle');
    const itemForm = document.getElementById('itemForm');

    if (!modal) return;

    if (itemId) {
        const item = AppState.menuItems.find(i => i.id === itemId);
        if (item) {
            document.getElementById('itemId').value = item.id;
            document.getElementById('itemName').value = item.name;
            document.getElementById('itemDescription').value = item.description;
            document.getElementById('itemPrice').value = item.price;
            document.getElementById('itemCategory').value = item.category;
            document.getElementById('itemEmoji').value = item.emoji;
            document.getElementById('itemImage').value = item.image || '';
            if (modalTitle) modalTitle.textContent = 'Edit Menu Item';
        }
    } else {
        itemForm.reset();
        document.getElementById('itemId').value = '';
        if (modalTitle) modalTitle.textContent = 'Add Menu Item';
    }

    modal.style.display = 'block';
}

function editMenuItem(itemId) {
    openItemModal(itemId);
}

function handleItemSave(e) {
    e.preventDefault();

    const itemId = document.getElementById('itemId').value;
    const name = document.getElementById('itemName').value;
    const description = document.getElementById('itemDescription').value;
    const price = parseFloat(document.getElementById('itemPrice').value);
    const category = document.getElementById('itemCategory').value;
    const emoji = document.getElementById('itemEmoji').value;
    const image = document.getElementById('itemImage').value.trim();

    if (itemId) {
        // Edit existing item
        const item = AppState.menuItems.find(i => i.id === parseInt(itemId));
        if (item) {
            item.name = name;
            item.description = description;
            item.price = price;
            item.category = category;
            item.emoji = emoji;
            item.image = image;
        }
    } else {
        // Add new item
        const newId = Math.max(...AppState.menuItems.map(i => i.id), 0) + 1;
        AppState.menuItems.push({
            id: newId,
            name,
            description,
            price,
            category,
            emoji,
            image
        });
    }

    saveMenuItems();
    renderAdminMenu();
    document.getElementById('itemModal').style.display = 'none';
}

function deleteMenuItem(itemId) {
    if (confirm('Are you sure you want to delete this menu item?')) {
        AppState.menuItems = AppState.menuItems.filter(i => i.id !== itemId);
        saveMenuItems();
        renderAdminMenu();
        renderStats();
    }
}

function renderStats() {
    const totalOrders = AppState.orders.length;
    const totalRevenue = AppState.orders.reduce((sum, order) => sum + order.total, 0);
    const pendingOrders = AppState.orders.filter(o => o.status === 'pending').length;
    const menuItemsCount = AppState.menuItems.length;

    const totalOrdersEl = document.getElementById('totalOrders');
    const totalRevenueEl = document.getElementById('totalRevenue');
    const pendingOrdersEl = document.getElementById('pendingOrders');
    const menuItemsEl = document.getElementById('menuItems');

    if (totalOrdersEl) totalOrdersEl.textContent = totalOrders;
    if (totalRevenueEl) totalRevenueEl.textContent = `$${totalRevenue.toFixed(2)}`;
    if (pendingOrdersEl) pendingOrdersEl.textContent = pendingOrders;
    if (menuItemsEl) menuItemsEl.textContent = menuItemsCount;
}

// Initialize pages on load
document.addEventListener('DOMContentLoaded', () => {
    initMenuPage();
    initAdminPage();
});

// Make functions available globally
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.closeOrderModal = closeOrderModal;
window.searchOrderByToken = searchOrderByToken;
window.updateOrderStatus = updateOrderStatus;
window.sendNotificationToCustomer = sendNotificationToCustomer;
window.deleteOrder = deleteOrder;
window.editMenuItem = editMenuItem;
window.deleteMenuItem = deleteMenuItem;

