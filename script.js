// ===============================================
// E-COMMERCE CART AND SEARCH LOGIC
// ===============================================

// Default products if Local Storage is empty (using INR values)
let defaultProducts = [
    // --- FIX APPLIED HERE: Added '.jpg' extension to all image filenames ---
    { id: 1, name: "Wireless Noise-Cancelling Headphones", price: 4999.00, image: "headphones.jpg" },
    { id: 2, name: "4K Ultra HD Smart TV", price: 45000.00, image: "smart-tv.jpg" },
    { id: 3, name: "Stainless Steel Coffee Maker", price: 2500.00, image: "coffee-maker.jpg" },
    { id: 4, name: "Professional Gaming Keyboard", price: 6500.00, image: "keyboard.jpg" }
];

// Load products and cart from Local Storage
let products = JSON.parse(localStorage.getItem('products')) || defaultProducts; 
let cart = JSON.parse(localStorage.getItem('cart')) || []; 
let nextProductId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1; 


// ===============================================
// CART & GENERAL UI FUNCTIONS
// ===============================================

// Function to render items inside the cart popup (Uses INR)
function renderCartItems() {
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalElement = document.getElementById('cart-total'); 
    if (!cartItemsContainer || !cartTotalElement) return;

    cartItemsContainer.innerHTML = '';
    let grandTotal = 0;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align: center;">Your cart is empty.</p>';
        cartTotalElement.textContent = '0.00'; 
        return;
    }

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        grandTotal += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="./images/${item.image}" alt="${item.name}" style="width: 50px; height: 50px; object-fit: cover;">
            <div class="item-details">
                <p class="item-name">${item.name}</p>
                <p class="item-qty">Qty: ${item.quantity} x ₹${item.price.toFixed(2)}</p>
            </div>
            <div class="item-price">₹${itemTotal.toFixed(2)}</div>
        `;
        cartItemsContainer.appendChild(cartItem);
    });

    cartTotalElement.textContent = grandTotal.toFixed(2);
}


// Helper function to update the cart icon count AND render cart details
function updateCartDisplay() {
    const cartCount = document.getElementById('cart-count');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCount) {
        cartCount.textContent = totalItems;
    }
    renderCartItems(); 
}

// Function to render products on the homepage (Uses INR)
function renderProducts(listToRender = products) {
    const productList = document.getElementById('product-list');
    if (!productList) return;
    productList.innerHTML = ''; 

    if (listToRender.length === 0) {
        productList.innerHTML = '<p style="text-align: center; width: 100%;">No products found for your search.</p>';
        return;
    }

    listToRender.forEach(product => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        // The image path is constructed here: ./images/${product.image}
        // If product.image was "headphones" (as before), the path was "./images/headphones" (INVALID)
        // Now it is "headphones.jpg", so the path is "./images/headphones.jpg" (VALID)
        productCard.innerHTML = `
            <a href="product-detail.html?id=${product.id}" class="product-link">
                <img src="./images/${product.image}" alt="${product.name}"> 
                <h3>${product.name}</h3>
            </a>
            <p class="price">₹${product.price.toFixed(2)}</p>
            <button class="add-to-cart-btn" data-id="${product.id}">Add to Cart</button>
        `;
        productList.appendChild(productCard);
    });

    document.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', handleAddToCart);
    });
}

function handleAddToCart(event) {
    if (!event.target.dataset.id) return;
    const productId = parseInt(event.target.dataset.id);
    const productToAdd = products.find(p => p.id === productId);

    if (productToAdd) {
        const existingItem = cart.find(item => item.id === productId);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push({ ...productToAdd, quantity: 1 });
        }
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartDisplay();
        alert(`${productToAdd.name} has been added to your cart!`); 
    }
}

function performSearch() {
    const searchInput = document.getElementById('search-input');
    if (!searchInput) return;

    const searchTerm = searchInput.value.toLowerCase();
    
    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm)
    );
    renderProducts(filteredProducts);
}

// ===============================================
// USER PROFILE LOGIC
// ===============================================

function updateProfileUI() {
    const userName = localStorage.getItem('userName');
    const userRole = localStorage.getItem('userRole');
    const userToken = localStorage.getItem('userToken');
    
    const profileIconContainer = document.getElementById('profile-icon-container');
    const profileInitial = document.getElementById('profile-initial');
    const loginLinkNav = document.getElementById('login-link-nav'); 

    if (userToken && userRole) {
        // User is logged in
        if (profileIconContainer) profileIconContainer.style.display = 'flex';
        
        // Use the first character of the stored userName for the initial, fallback to role/U
        const initial = (userName || userRole || 'U').charAt(0).toUpperCase();
        if (profileInitial) profileInitial.textContent = initial;

        // Update Nav Link to show 'Profile'
        if (loginLinkNav) {
             loginLinkNav.textContent = 'Profile';
             loginLinkNav.href = '#'; 
        }

        // Update Modal Details (These IDs are in index.html)
        const modalUserName = document.getElementById('modal-user-name');
        const modalUserEmail = document.getElementById('modal-user-email');
        const modalUserRole = document.getElementById('modal-user-role');
        
        // This is where the stored name is displayed
        if (modalUserName) modalUserName.textContent = userName || 'N/A';
        
        // Simulating Email based on username for display
        const emailBase = (userName || 'user').toLowerCase().replace(/\s/g, '.');
        if (modalUserEmail) modalUserEmail.textContent = `${emailBase}@deemall.com`; 
        
        if (modalUserRole) modalUserRole.textContent = userRole || 'Customer';

    } else {
        // User is logged out
        if (profileIconContainer) profileIconContainer.style.display = 'none';
        if (loginLinkNav) {
            loginLinkNav.textContent = 'Account';
            loginLinkNav.href = 'account.html'; 
        }
    }
}

function openProfileModal() {
    const userToken = localStorage.getItem('userToken');
    const profileModal = document.getElementById('profile-modal');
    if (userToken && profileModal) {
        updateProfileUI(); // Ensure latest details are rendered
        profileModal.style.display = 'block';
    } else {
        // If not logged in, clicking the link/icon should navigate to login page
        window.location.href = 'account.html';
    }
}

function closeProfileModal() {
    const profileModal = document.getElementById('profile-modal');
    if (profileModal) profileModal.style.display = 'none';
}


function handleLogout() {
    localStorage.removeItem('userToken');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName'); 
    alert('Logged out successfully.');
    closeProfileModal();
    updateProfileUI(); 
    window.location.href = 'index.html';
}

// ===============================================
// ADMIN DASHBOARD LOGIC (Simplified/Unchanged)
// ===============================================

function renderAdminProductList(listToRender = products) {
    const adminListBody = document.getElementById('admin-product-list');
    if (!adminListBody) return;
    adminListBody.innerHTML = '';

    if (listToRender.length === 0) {
        adminListBody.innerHTML = '<tr><td colspan="5" style="text-align: center;">No products available.</td></tr>';
        return;
    }
    
    listToRender.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>₹${product.price.toFixed(2)}</td>
            <td>${product.image}</td>
            <td>
                <button class="action-btn btn-edit" data-id="${product.id}">Edit</button>
                <button class="action-btn btn-delete" data-id="${product.id}">Delete</button>
            </td>
        `;
        adminListBody.appendChild(row);
    });
}

function handleProductSubmit(isEdit = false, currentProduct = null) {
    // Corrected prompt template literal usage
    let newName = prompt(`Enter ${isEdit ? 'new' : 'product'} name:, currentProduct ? currentProduct.name : ''`);
    if (!newName) return; 

    let newPrice = prompt(`Enter price (in INR):, currentProduct ? currentProduct.price : ''`);
    newPrice = parseFloat(newPrice);
    if (isNaN(newPrice) || newPrice <= 0) {
        alert("Invalid price.");
        return;
    }

    let newImage = prompt(`Enter image filename:, currentProduct ? currentProduct.image : 'default.jpg'`);
    if (!newImage) return;

    setTimeout(() => {
        if (isEdit) {
            const index = products.findIndex(p => p.id === currentProduct.id);
            if (index !== -1) {
                products[index] = {
                    id: currentProduct.id,
                    name: newName,
                    price: newPrice,
                    image: newImage
                };
                alert(`${newName} updated successfully!`);
            }
        } else {
            const newProduct = {
                id: nextProductId++,
                name: newName,
                price: newPrice,
                image: newImage
            };
            products.push(newProduct);
            alert(`${newName} added successfully!`);
        }
        
        localStorage.setItem('products', JSON.stringify(products));
        renderAdminProductList(products); 
        if (document.getElementById('product-list')) {
             renderProducts(); 
        }
    }, 500); 
}


function handleAddProduct() {
    handleProductSubmit(false);
}

function handleEditProduct(productId) {
    const productToEdit = products.find(p => p.id === productId);
    if (!productToEdit) {
        alert('Product not found.');
        return;
    }
    handleProductSubmit(true, productToEdit);
}

async function handleDeleteProduct(productId) {
    if (confirm(`Are you sure you want to delete Product ID ${productId}?`)) {
        await new Promise(resolve => setTimeout(resolve, 300));
        const initialLength = products.length;
        products = products.filter(p => p.id !== productId);
        
        if (products.length < initialLength) {
            alert(`Product ID ${productId} deleted successfully!`);
            localStorage.setItem('products', JSON.stringify(products)); 
            renderAdminProductList(products);
            if (document.getElementById('product-list')) {
                 renderProducts(); 
            }
        } else {
            alert('Deletion failed or product not found.');
        }
    }
}


function checkAdminAuth() {
    const userRole = localStorage.getItem('userRole');
    const token = localStorage.getItem('userToken');

    if (window.location.pathname.includes('admin_dashboard.html')) {
        if (userRole !== 'admin' || !token) {
            alert('Access Denied. Please log in as an Admin.');
            window.location.href = 'admin_login.html';
        } else {
            renderAdminProductList();
        }
    }
}

// ===============================================
// MAIN INITIALIZATION & EVENT LISTENERS
// ===============================================

document.addEventListener('DOMContentLoaded', () => {
    
    // --- UI Element References ---
    const hamburgerButton = document.getElementById('hamburger-menu');
    const navWrapper = document.getElementById('nav-wrapper'); 
    const cartButton = document.getElementById('cart-button');
    const cartPopup = document.getElementById('cart-popup');
    const closeCartButton = document.getElementById('close-cart');
    const searchButton = document.getElementById('search-button');
    const searchInput = document.getElementById('search-input');
    
    // PROFILE/MODAL ELEMENTS
    const profileIconContainer = document.getElementById('profile-icon-container');
    const closeProfileModalBtn = document.getElementById('close-profile-modal');
    const logoutBtnModal = document.getElementById('logout-btn-modal');
    const profileModal = document.getElementById('profile-modal');
    const loginLinkNav = document.getElementById('login-link-nav');

    // Admin elements
    const adminLogoutBtn = document.getElementById('admin-logout-btn');
    const addProductBtn = document.getElementById('add-product-btn');
    const adminProductListBody = document.getElementById('admin-product-list'); 


    // --- Mobile Nav Toggle ---
    if (hamburgerButton && navWrapper) {
        hamburgerButton.addEventListener('click', () => {
            navWrapper.classList.toggle('menu-open'); 
        });
    }
    
    // --- Profile Modal Listeners ---
    if (profileIconContainer) {
        profileIconContainer.addEventListener('click', openProfileModal);
    }
    if (loginLinkNav) {
        loginLinkNav.addEventListener('click', (e) => {
            if (localStorage.getItem('userToken')) {
                e.preventDefault(); 
                openProfileModal();
            }
        });
    }

    if (closeProfileModalBtn) {
        closeProfileModalBtn.addEventListener('click', closeProfileModal);
    }
    if (logoutBtnModal) {
        logoutBtnModal.addEventListener('click', handleLogout);
    }
    if (profileModal) {
        window.addEventListener('click', (e) => {
            if (e.target === profileModal) {
                closeProfileModal();
            }
        });
    }

    // --- Cart Popup Toggle & Search ---
    if (cartButton && cartPopup) {
        cartButton.addEventListener('click', (e) => {
            e.stopPropagation(); 
            cartPopup.classList.toggle('cart-popup-hidden');
            updateCartDisplay(); 
        });
        if (closeCartButton) {
            closeCartButton.addEventListener('click', () => {
                cartPopup.classList.add('cart-popup-hidden');
            });
        }
        document.addEventListener('click', (e) => {
            // Check if cart popup is open and click is outside
            if (cartPopup && !cartPopup.contains(e.target) && !cartButton.contains(e.target) && !cartPopup.classList.contains('cart-popup-hidden')) {
                 cartPopup.classList.add('cart-popup-hidden');
            }
        });
    }

    if (searchButton) {
        searchButton.addEventListener('click', performSearch);
    }
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }

    // --- Admin Dashboard Specific Listeners ---
    if (adminLogoutBtn) {
        adminLogoutBtn.addEventListener('click', handleLogout);
    }
    if (addProductBtn) {
        addProductBtn.addEventListener('click', handleAddProduct);
    }
    if (adminProductListBody) {
        adminProductListBody.addEventListener('click', (event) => {
            const target = event.target;
            const productId = parseInt(target.dataset.id);

            if (target.classList.contains('btn-edit')) {
                handleEditProduct(productId);
            } else if (target.classList.contains('btn-delete')) {
                handleDeleteProduct(productId);
            }
        });
    }

    // --- Authentication Forms (Unchanged, assuming they work with the backend) ---
    
    // User Registration
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async function(event) {
            event.preventDefault();
            const nameValue = document.getElementById('name').value;
            const emailValue = document.getElementById('reg-email').value; 
            const passwordValue = document.getElementById('reg-password').value;
            try {
                const response = await fetch('http://localhost:3000/api/auth/register', { 
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: nameValue, email: emailValue, password: passwordValue })
                });
                const data = await response.json();
                if (response.ok) {
                    alert('Registration Successful! Please login now.');
                    window.location.href = 'account.html'; 
                } else {
                    alert('Registration Failed: ' + data.message);
                }
            } catch (error) {
                alert('Registration failed. Check server connection (port 3000).');
            }
        });
    }

    // User Login
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(event) {
            event.preventDefault(); 
            const userIdentifier = document.getElementById('email').value;
            const passwordValue = document.getElementById('password').value;
            
            try {
                const response = await fetch('http://localhost:3000/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: userIdentifier, password: passwordValue })
                });

                const data = await response.json();
                
                // 🔥 FIX: Ensure data.username is used for the full name.
                if (response.ok) {
                    const userFullName = data.username || data.role || 'User'; 
                    
                    localStorage.setItem('userToken', data.token);
                    localStorage.setItem('userRole', data.role || 'user');
                    localStorage.setItem('userName', userFullName); // Stores 'Rohan kumar'
                    
                    alert(`Login Successful! Welcome ${userFullName}`);
                    window.location.href = 'index.html';
                } else {
                    alert('Login Failed: ' + data.message);
                }
            } catch (error) {
                alert('Login failed. Check server connection (port 3000).');
            }
        });
    }
    
    // Admin Login
    const adminLoginForm = document.getElementById('admin-login-form');
    if (adminLoginForm) {
        adminLoginForm.addEventListener('submit', async function(event) {
            event.preventDefault(); 
            const emailValue = document.getElementById('admin-email').value; 
            const passwordValue = document.getElementById('admin-password').value;

            try {
                const response = await fetch('http://localhost:3000/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username: emailValue, password: passwordValue })
                });

                const data = await response.json();
                if (response.ok) {
                    if (data.role !== 'admin') {
                         alert('Login successful, but this account is not an Admin.');
                         return;
                    }
                    // 🔥 FIX: Ensure data.username is used for the Admin name.
                    const adminFullName = data.username || 'Admin';

                    localStorage.setItem('userToken', data.token);
                    localStorage.setItem('userRole', data.role); 
                    localStorage.setItem('userName', adminFullName); // Stores Admin's full name or 'Admin'
                    
                    alert('Admin Login Successful! Redirecting to dashboard...');
                    window.location.href = 'admin_dashboard.html'; 
                } else {
                    alert('Admin Login Failed: ' + data.message);
                }
            } catch (error) {
                alert('Admin Login failed. Check server connection (port 3000).');
            }
        });
    }


    // --- 4. Page Load Initialization ---
    if (document.getElementById('product-list')) {
        renderProducts();
    }
    updateCartDisplay(); 
    checkAdminAuth(); 
    updateProfileUI(); 
});