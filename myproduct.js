// ==================== DOM Elements ====================
const productsGrid = document.getElementById('productsGrid');
const productsTable = document.getElementById('productsTable');
const tableBody = document.getElementById('tableBody');
const emptyState = document.getElementById('emptyState');
const statusFilter = document.getElementById('statusFilter');
const deleteModal = document.getElementById('deleteModal');
const statsModal = document.getElementById('statsModal');
const closeModalBtn = document.getElementById('closeModalBtn');
const closeStatsModalBtn = document.getElementById('closeStatsModalBtn');
const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
const productNameToDelete = document.getElementById('productNameToDelete');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');
const productCountBadge = document.getElementById('productCountBadge');
const addProductBtn = document.getElementById('addProductBtn');
const statsBtn = document.getElementById('statsBtn');
const advancedSearchBtn = document.getElementById('advancedSearchBtn');
const advancedSearchPanel = document.getElementById('advancedSearchPanel');
const applyFiltersBtn = document.getElementById('applyFiltersBtn');
const resetFiltersBtn = document.getElementById('resetFiltersBtn');
const clearFiltersBtn = document.getElementById('clearFiltersBtn');
const gridViewBtn = document.getElementById('gridViewBtn');
const tableViewBtn = document.getElementById('tableViewBtn');
const exportExcelBtn = document.getElementById('exportExcelBtn');
const loadingIndicator = document.getElementById('loadingIndicator');
const endMessage = document.getElementById('endMessage');

// Stats counters
const activeCount = document.getElementById('activeCount');
const archivedCount = document.getElementById('archivedCount');
const newCount = document.getElementById('newCount');

// ==================== State Management ====================
let currentProductToDelete = null;
let chartInstance = null;
let currentView = 'grid'; // 'grid' or 'table'
let isLoading = false;
let hasMoreProducts = true;
let currentPage = 1;
const productsPerPage = 6; // Simulate loading 6 products at a time

// ==================== Utility Functions ====================

// Show toast notification
function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Update product count badges
function updateProductCount() {
    const allProducts = document.querySelectorAll('.product-card');
    const visibleProducts = document.querySelectorAll('.product-card:not([style*="display: none"])');
    const activeProducts = document.querySelectorAll('.product-card[data-status="active"]');
    const archivedProducts = document.querySelectorAll('.product-card[data-status="archived"]');
    const newProducts = document.querySelectorAll('.product-card[data-is-new="true"]');
    
    productCountBadge.textContent = visibleProducts.length;
    activeCount.textContent = activeProducts.length;
    archivedCount.textContent = archivedProducts.length;
    newCount.textContent = newProducts.length;
}

// ==================== Modal Functions ====================

// Open delete modal
function openDeleteModal(productId, productName) {
    currentProductToDelete = productId;
    productNameToDelete.textContent = productName;
    confirmDeleteBtn.setAttribute('data-product-id', productId);
    deleteModal.classList.add('active');
}

// Close delete modal
function closeDeleteModal() {
    deleteModal.classList.remove('active');
    currentProductToDelete = null;
}

// Open statistics modal
function openStatsModal() {
    updateStatistics();
    statsModal.classList.add('active');
    setTimeout(() => {
        createStatusChart();
    }, 100);
}

// Close statistics modal
function closeStatsModal() {
    statsModal.classList.remove('active');
    if (chartInstance) {
        chartInstance.destroy();
        chartInstance = null;
    }
}

// ==================== Statistics Functions ====================

function updateStatistics() {
    const allProducts = document.querySelectorAll('.product-card');
    const activeProducts = document.querySelectorAll('.product-card[data-status="active"]');
    const archivedProducts = document.querySelectorAll('.product-card[data-status="archived"]');
    const newProducts = document.querySelectorAll('.product-card[data-is-new="true"]');
    
    // Calculate total views
    let totalViewsCount = 0;
    allProducts.forEach(product => {
        const viewsText = product.querySelector('.product-views').textContent;
        const views = parseInt(viewsText.replace(/[^\d]/g, ''));
        totalViewsCount += views;
    });
    
    const avgViewsCount = allProducts.length > 0 ? Math.round(totalViewsCount / allProducts.length) : 0;
    
    // Update stats
    document.getElementById('totalProducts').textContent = allProducts.length;
    document.getElementById('statsActiveProducts').textContent = activeProducts.length;
    document.getElementById('statsArchivedProducts').textContent = archivedProducts.length;
    document.getElementById('statsNewProducts').textContent = newProducts.length;
    document.getElementById('totalViews').textContent = totalViewsCount.toLocaleString('fr-FR');
    document.getElementById('avgViews').textContent = avgViewsCount.toLocaleString('fr-FR');
    
    // Update chart legend
    document.getElementById('chartActiveCount').textContent = activeProducts.length;
    document.getElementById('chartArchivedCount').textContent = archivedProducts.length;
}

function createStatusChart() {
    const canvas = document.getElementById('statusChart');
    const ctx = canvas.getContext('2d');
    
    const activeProducts = document.querySelectorAll('.product-card[data-status="active"]').length;
    const archivedProducts = document.querySelectorAll('.product-card[data-status="archived"]').length;
    
    // Simple pie chart implementation
    const total = activeProducts + archivedProducts;
    const activePercentage = (activeProducts / total) * 100;
    const archivedPercentage = (archivedProducts / total) * 100;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Set canvas size
    canvas.width = 300;
    canvas.height = 300;
    
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = 100;
    
    // Draw active slice
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, 0, (activePercentage / 100) * 2 * Math.PI);
    ctx.closePath();
    ctx.fillStyle = '#10b981';
    ctx.fill();
    
    // Draw archived slice
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, radius, (activePercentage / 100) * 2 * Math.PI, 2 * Math.PI);
    ctx.closePath();
    ctx.fillStyle = '#6b7280';
    ctx.fill();
    
    // Add text labels
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    
    // Active label
    if (activePercentage > 10) {
        const activeAngle = (activePercentage / 100) * Math.PI;
        const activeLabelX = centerX + (radius / 2) * Math.cos(activeAngle);
        const activeLabelY = centerY + (radius / 2) * Math.sin(activeAngle);
        ctx.fillText(`${Math.round(activePercentage)}%`, activeLabelX, activeLabelY);
    }
    
    // Archived label
    if (archivedPercentage > 10) {
        const archivedAngle = ((activePercentage / 100) * 2 * Math.PI) + ((archivedPercentage / 100) * Math.PI);
        const archivedLabelX = centerX + (radius / 2) * Math.cos(archivedAngle);
        const archivedLabelY = centerY + (radius / 2) * Math.sin(archivedAngle);
        ctx.fillText(`${Math.round(archivedPercentage)}%`, archivedLabelX, archivedLabelY);
    }
}

// ==================== Product Actions ====================

// Handle product deletion
function deleteProduct(productId) {
    const productCard = document.querySelector(`[data-product-id="${productId}"]`);
    
    if (productCard) {
        productCard.style.transition = 'all 0.3s ease-out';
        productCard.style.opacity = '0';
        productCard.style.transform = 'scale(0.9)';
        
        setTimeout(() => {
            productCard.remove();
            updateProductCount();
            checkEmptyState();
            showToast('Produit supprimé avec succès');
        }, 300);
    }
    
    closeDeleteModal();
}

// Copy landing page link
function copyLandingPageLink(productId) {
    const link = `https://youzinelegancia.com/landing/${productId}`;
    
    navigator.clipboard.writeText(link).then(() => {
        showToast('Lien copié dans le presse-papiers !');
    }).catch(() => {
        showToast('Erreur lors de la copie du lien');
    });
}

// Open landing page
function openLandingPage(productId) {
    const link = `https://youzinelegancia.com/landing/${productId}`;
    showToast('Ouverture de la Landing Page...');
    console.log('Opening landing page:', link);
}

// Modify product
function modifyProduct(productId) {
    showToast('Redirection vers la modification...');
    console.log('Modifying product:', productId);
}

// Associate with store
function associateStore(productId) {
    showToast('Ouverture de la sélection de magasin...');
    console.log('Associate store for product:', productId);
}

// Print product card
function printProductCard(productId) {
    const productCard = document.querySelector(`[data-product-id="${productId}"]`);
    if (!productCard) return;
    
    const productName = productCard.querySelector('.product-name').textContent;
    const productMeta = productCard.querySelector('.product-meta').textContent;
    const productPrice = productCard.querySelector('.price-current').textContent;
    const productImage = productCard.querySelector('.main-image').src;
    const productViews = productCard.querySelector('.product-views').textContent;
    const stockQuantity = productCard.querySelector('.stock-quantity').textContent;
    
    const printContent = `
        <!DOCTYPE html>
        <html lang="fr">
        <head>
            <meta charset="UTF-8">
            <title>Fiche Produit - ${productName}</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    max-width: 800px;
                    margin: 40px auto;
                    padding: 20px;
                }
                .header {
                    text-align: center;
                    border-bottom: 3px solid #4169E1;
                    padding-bottom: 20px;
                    margin-bottom: 30px;
                }
                .header h1 {
                    color: #4169E1;
                    margin: 0;
                }
                .product-info {
                    display: flex;
                    gap: 30px;
                    margin-bottom: 30px;
                }
                .product-image {
                    flex: 0 0 300px;
                }
                .product-image img {
                    width: 100%;
                    border-radius: 8px;
                    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
                }
                .product-details {
                    flex: 1;
                }
                .product-details h2 {
                    margin-top: 0;
                    color: #333;
                }
                .detail-row {
                    margin: 15px 0;
                    padding: 10px;
                    background: #f8f9fa;
                    border-radius: 5px;
                }
                .detail-row strong {
                    color: #666;
                }
                .price {
                    font-size: 32px;
                    color: #4169E1;
                    font-weight: bold;
                }
                .footer {
                    margin-top: 40px;
                    text-align: center;
                    color: #666;
                    font-size: 12px;
                    border-top: 1px solid #ddd;
                    padding-top: 20px;
                }
            </style>
        </head>
        <body>
            <div class="header">
                <h1>YouZinElegancia</h1>
                <p>Fiche Produit</p>
            </div>
            <div class="product-info">
                <div class="product-image">
                    <img src="${productImage}" alt="${productName}">
                </div>
                <div class="product-details">
                    <h2>${productName}</h2>
                    <div class="detail-row">
                        <strong>Marque & Catégorie:</strong> ${productMeta}
                    </div>
                    <div class="detail-row">
                        <strong>Prix:</strong> <span class="price">${productPrice}</span>
                    </div>
                    <div class="detail-row">
                        <strong>Vues:</strong> ${productViews}
                    </div>
                    <div class="detail-row">
                        <strong>Stock:</strong> ${stockQuantity}
                    </div>
                    <div class="detail-row">
                        <strong>ID Produit:</strong> ${productId}
                    </div>
                </div>
            </div>
            <div class="footer">
                <p>Document généré le ${new Date().toLocaleDateString('fr-FR')} à ${new Date().toLocaleTimeString('fr-FR')}</p>
                <p>YouZinElegancia - Plateforme de gestion de produits</p>
            </div>
        </body>
        </html>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.focus();
    
    setTimeout(() => {
        printWindow.print();
    }, 250);
    
    showToast('Fiche produit prête pour l\'impression');
}

// ==================== Search & Filter ====================

// Simple filter by status
function filterByStatus() {
    const selectedStatus = statusFilter.value;
    const products = document.querySelectorAll('.product-card');
    
    products.forEach(product => {
        const productStatus = product.getAttribute('data-status');
        const isNew = product.getAttribute('data-is-new') === 'true';
        
        if (selectedStatus === 'all') {
            product.style.display = '';
        } else if (selectedStatus === 'new') {
            product.style.display = isNew ? '' : 'none';
        } else if (selectedStatus === productStatus) {
            product.style.display = '';
        } else {
            product.style.display = 'none';
        }
    });
    
    updateProductCount();
    checkEmptyState();
}

// Advanced search
function applyAdvancedFilters() {
    const filterName = document.getElementById('filterName').value.toLowerCase();
    const filterBrand = document.getElementById('filterBrand').value.toLowerCase();
    const filterCategory = document.getElementById('filterCategory').value;
    const filterMinPrice = parseFloat(document.getElementById('filterMinPrice').value) || 0;
    const filterMaxPrice = parseFloat(document.getElementById('filterMaxPrice').value) || Infinity;
    const filterStock = document.getElementById('filterStock').value;
    const filterStatus = document.getElementById('filterStatus').value;
    const filterNew = document.getElementById('filterNew').checked;
    const filterQuality = document.getElementById('filterQuality').checked;
    
    const products = document.querySelectorAll('.product-card');
    
    products.forEach(product => {
        const productName = product.querySelector('.product-name').textContent.toLowerCase();
        const productBrand = product.getAttribute('data-brand').toLowerCase();
        const productCategory = product.getAttribute('data-category');
        const productPrice = parseFloat(product.getAttribute('data-price'));
        const productStockStatus = product.getAttribute('data-stock-status');
        const productStatus = product.getAttribute('data-status');
        const isNew = product.getAttribute('data-is-new') === 'true';
        const hasQuality = product.getAttribute('data-has-quality') === 'true';
        
        let shouldShow = true;
        
        // Name filter
        if (filterName && !productName.includes(filterName)) {
            shouldShow = false;
        }
        
        // Brand filter
        if (filterBrand && !productBrand.includes(filterBrand)) {
            shouldShow = false;
        }
        
        // Category filter
        if (filterCategory && productCategory !== filterCategory) {
            shouldShow = false;
        }
        
        // Price filter
        if (productPrice < filterMinPrice || productPrice > filterMaxPrice) {
            shouldShow = false;
        }
        
        // Stock filter
        if (filterStock && productStockStatus !== filterStock) {
            shouldShow = false;
        }
        
        // Status filter
        if (filterStatus && productStatus !== filterStatus) {
            shouldShow = false;
        }
        
        // New filter
        if (filterNew && !isNew) {
            shouldShow = false;
        }
        
        // Quality filter
        if (filterQuality && !hasQuality) {
            shouldShow = false;
        }
        
        product.style.display = shouldShow ? '' : 'none';
    });
    
    updateProductCount();
    checkEmptyState();
    advancedSearchPanel.classList.remove('active');
    showToast('Filtres appliqués avec succès');
}

// Reset filters
function resetAdvancedFilters() {
    document.getElementById('filterName').value = '';
    document.getElementById('filterBrand').value = '';
    document.getElementById('filterCategory').value = '';
    document.getElementById('filterMinPrice').value = '';
    document.getElementById('filterMaxPrice').value = '';
    document.getElementById('filterStock').value = '';
    document.getElementById('filterStatus').value = '';
    document.getElementById('filterNew').checked = false;
    document.getElementById('filterQuality').checked = false;
    
    const products = document.querySelectorAll('.product-card');
    products.forEach(product => {
        product.style.display = '';
    });
    
    statusFilter.value = 'all';
    
    updateProductCount();
    checkEmptyState();
    showToast('Filtres réinitialisés');
}

// Check if products grid is empty
function checkEmptyState() {
    const visibleProducts = document.querySelectorAll('.product-card:not([style*="display: none"])');
    
    if (visibleProducts.length === 0) {
        productsGrid.style.display = 'none';
        productsTable.style.display = 'none';
        emptyState.style.display = 'block';
    } else {
        if (currentView === 'grid') {
            productsGrid.style.display = 'grid';
            productsTable.style.display = 'none';
        } else {
            productsGrid.style.display = 'none';
            productsTable.style.display = 'block';
        }
        emptyState.style.display = 'none';
    }
}

// ==================== View Toggle Functions ====================

function switchToGridView() {
    currentView = 'grid';
    productsGrid.style.display = 'grid';
    productsTable.style.display = 'none';
    gridViewBtn.classList.add('active');
    tableViewBtn.classList.remove('active');
    showToast('Mode grille activé');
}

function switchToTableView() {
    currentView = 'table';
    productsGrid.style.display = 'none';
    productsTable.style.display = 'block';
    gridViewBtn.classList.remove('active');
    tableViewBtn.classList.add('active');
    populateTableView();
    showToast('Mode tableau activé');
}

function populateTableView() {
    const products = document.querySelectorAll('.product-card:not([style*="display: none"])');
    tableBody.innerHTML = '';
    
    products.forEach(product => {
        const productId = product.getAttribute('data-product-id');
        const image = product.querySelector('.main-image').src;
        const name = product.querySelector('.product-name').textContent;
        const category = product.querySelector('.product-meta').textContent;
        const price = product.querySelector('.price-current').textContent;
        const priceOld = product.querySelector('.price-original')?.textContent || '';
        const stockQuantity = product.querySelector('.stock-quantity').textContent;
        const stockFill = product.querySelector('.stock-bar-fill').style.width;
        const views = product.querySelector('.product-views').textContent;
        const status = product.getAttribute('data-status');
        const isNew = product.getAttribute('data-is-new') === 'true';
        
        const row = document.createElement('tr');
        row.setAttribute('data-product-id', productId);
        
        row.innerHTML = `
            <td><img src="${image}" alt="${name}" class="table-product-image"></td>
            <td>
                <div class="table-product-info">
                    <div class="table-product-meta">
                        <span class="table-product-name">${name}</span>
                        ${isNew ? '<span class="table-badge-new">🆕 Nouveau</span>' : ''}
                    </div>
                    <span class="table-product-category">${category}</span>
                </div>
            </td>
            <td>${category.split('•')[0].trim()}</td>
            <td>
                <div class="table-price">${price}</div>
                ${priceOld ? `<span class="table-price-old">${priceOld}</span>` : ''}
            </td>
            <td>
                <div class="table-stock">
                    <span class="table-stock-quantity">${stockQuantity}</span>
                    <div class="table-stock-bar">
                        <div class="table-stock-bar-fill" style="width: ${stockFill}"></div>
                    </div>
                </div>
            </td>
            <td><span class="table-views">${views}</span></td>
            <td><span class="table-status ${status}">${status === 'active' ? 'Actif' : 'Archivé'}</span></td>
            <td>
                <div class="table-actions">
                    <button class="table-action-btn primary" data-action="landing" data-product-id="${productId}" title="Landing Page">🌐</button>
                    <button class="table-action-btn" data-action="copy" data-product-id="${productId}" title="Copier">📋</button>
                    <button class="table-action-btn" data-action="print" data-product-id="${productId}" title="Imprimer">🖨️</button>
                    <button class="table-action-btn" data-action="modifier" data-product-id="${productId}" title="Modifier">✏️</button>
                    <button class="table-action-btn danger" data-action="supprimer" data-product-id="${productId}" title="Supprimer">🗑️</button>
                </div>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
}

// ==================== Export to Excel ====================

function exportToExcel() {
    const products = document.querySelectorAll('.product-card');
    
    // Create CSV content
    let csvContent = "ID,Nom,Marque,Catégorie,Prix,Prix Original,Stock,Vues,Statut,Nouveau\n";
    
    products.forEach(product => {
        const productId = product.getAttribute('data-product-id');
        const name = product.querySelector('.product-name').textContent;
        const meta = product.querySelector('.product-meta').textContent.split('•');
        const brand = meta[0].trim();
        const category = meta[1].trim();
        const price = product.querySelector('.price-current').textContent.replace(',', '.');
        const priceOld = product.querySelector('.price-original')?.textContent.replace(',', '.') || '';
        const stock = product.querySelector('.stock-quantity').textContent;
        const views = product.querySelector('.product-views').textContent.replace(/[^\d]/g, '');
        const status = product.getAttribute('data-status') === 'active' ? 'Actif' : 'Archivé';
        const isNew = product.getAttribute('data-is-new') === 'true' ? 'Oui' : 'Non';
        
        csvContent += `"${productId}","${name}","${brand}","${category}","${price}","${priceOld}","${stock}","${views}","${status}","${isNew}"\n`;
    });
    
    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `produits_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('Export Excel réussi! Fichier téléchargé.');
}

// ==================== Infinite Scroll ====================

function handleInfiniteScroll() {
    if (isLoading || !hasMoreProducts) return;
    
    const scrollPosition = window.innerHeight + window.scrollY;
    const pageHeight = document.documentElement.scrollHeight;
    
    // When user is 200px from bottom
    if (scrollPosition >= pageHeight - 200) {
        loadMoreProducts();
    }
}

function loadMoreProducts() {
    if (isLoading || !hasMoreProducts) return;
    
    isLoading = true;
    loadingIndicator.style.display = 'block';
    endMessage.style.display = 'none';
    
    // Simulate API call delay
    setTimeout(() => {
        currentPage++;
        
        // Simulate: after page 2, no more products (in real app, this comes from backend)
        if (currentPage > 2) {
            hasMoreProducts = false;
            loadingIndicator.style.display = 'none';
            endMessage.style.display = 'block';
            showToast('Tous les produits ont été chargés');
        } else {
            // In real app, you would fetch from backend here
            // For now, we just show a message
            loadingIndicator.style.display = 'none';
            showToast(`Page ${currentPage} chargée (simulation)`);
            
            // Note: In real implementation, you would append new product cards here
            // const newProducts = fetchProductsFromAPI(currentPage);
            // appendProductsToGrid(newProducts);
        }
        
        isLoading = false;
    }, 1000);
}

// ==================== Event Listeners ====================

// Status filter
statusFilter.addEventListener('change', filterByStatus);

// Advanced search toggle
advancedSearchBtn.addEventListener('click', () => {
    advancedSearchPanel.classList.toggle('active');
});

// Apply advanced filters
applyFiltersBtn.addEventListener('click', applyAdvancedFilters);

// Reset filters
resetFiltersBtn.addEventListener('click', resetAdvancedFilters);

// Clear filters from empty state
if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', resetAdvancedFilters);
}

// Statistics button
statsBtn.addEventListener('click', openStatsModal);

// View toggle buttons
gridViewBtn.addEventListener('click', switchToGridView);
tableViewBtn.addEventListener('click', switchToTableView);

// Export to Excel button
exportExcelBtn.addEventListener('click', exportToExcel);

// Infinite scroll
window.addEventListener('scroll', handleInfiniteScroll);

// Modal close buttons
closeModalBtn.addEventListener('click', closeDeleteModal);
closeStatsModalBtn.addEventListener('click', closeStatsModal);
cancelDeleteBtn.addEventListener('click', closeDeleteModal);

// Click outside modal to close
deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) {
        closeDeleteModal();
    }
});

statsModal.addEventListener('click', (e) => {
    if (e.target === statsModal) {
        closeStatsModal();
    }
});

// Confirm delete button
confirmDeleteBtn.addEventListener('click', () => {
    const productId = confirmDeleteBtn.getAttribute('data-product-id');
    deleteProduct(productId);
});

// Add product button
addProductBtn.addEventListener('click', () => {
    showToast('Redirection vers l\'ajout de produit...');
    console.log('Add new product');
});

// Product action buttons (Event Delegation)
document.addEventListener('click', (e) => {
    const target = e.target.closest('button[data-action]');
    
    if (!target) return;
    
    const action = target.getAttribute('data-action');
    const productId = target.getAttribute('data-product-id');
    
    switch(action) {
        case 'landing':
            openLandingPage(productId);
            break;
            
        case 'copy':
            copyLandingPageLink(productId);
            break;
            
        case 'modifier':
            modifyProduct(productId);
            break;
            
        case 'store':
            associateStore(productId);
            break;
            
        case 'supprimer':
            const productCard = target.closest('.product-card');
            const productName = productCard.querySelector('.product-name').textContent;
            openDeleteModal(productId, productName);
            break;
            
        case 'print':
            printProductCard(productId);
            break;
    }
});

// ==================== Hover Image Gallery (Desktop Only) ====================
const productCards = document.querySelectorAll('.product-card');

productCards.forEach(card => {
    const hoverImages = card.querySelector('.hover-images');
    const mainImage = card.querySelector('.main-image');
    
    if (hoverImages && mainImage) {
        const images = hoverImages.querySelectorAll('img');
        
        images.forEach(img => {
            img.addEventListener('click', () => {
                const newSrc = img.src;
                mainImage.src = newSrc;
            });
        });
    }
});

// ==================== Initialization ====================
document.addEventListener('DOMContentLoaded', () => {
    updateProductCount();
    checkEmptyState();
    console.log('✅ Page Mes Produits initialisée avec toutes les nouvelles fonctionnalités');
});
