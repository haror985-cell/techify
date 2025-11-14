// Import Firebase modules
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getFirestore, collection, getDocs, getDoc, addDoc, updateDoc, deleteDoc, doc, setDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js';
import { getAnalytics } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js';
import { getAuth, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';

// Initialize Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCwUz6hAxs2pkKReQLCpH5IKCbIjWsEgD8",
  authDomain: "droptechify-42146.firebaseapp.com",
  projectId: "droptechify-42146",
  storageBucket: "droptechify-42146.firebasestorage.app",
  messagingSenderId: "686837470312",
  appId: "1:686837470312:web:e2cf13bffe9da5f1d157dd",
  measurementId: "G-XZZR31FJW4"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);
const analytics = getAnalytics(app);
const auth = getAuth(app);

// Check authentication
onAuthStateChanged(auth, (user) => {
    if (!user) {
        window.location.href = 'login.html';
    }
});

// Navigation
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        document.querySelectorAll('.page-content').forEach(p => p.classList.remove('active'));
        
        this.classList.add('active');
        const page = this.getAttribute('data-page');
        document.getElementById(page).classList.add('active');
        
        loadPageData(page);
    });
});

// Load Dashboard Stats
async function loadDashboardStats() {
    try {
        const contactsSnapshot = await getDocs(collection(db, 'contacts'));
        const reviewsSnapshot = await getDocs(collection(db, 'reviews'));
        const portfolioSnapshot = await getDocs(collection(db, 'portfolio'));
        const servicesSnapshot = await getDocs(collection(db, 'services'));
        
        // Update stats
        document.getElementById('totalOrders').textContent = portfolioSnapshot.size;
        document.getElementById('totalReviews').textContent = reviewsSnapshot.size;
        document.getElementById('totalVisitors').textContent = contactsSnapshot.size;
        
        // Update contact badge
        document.getElementById('contactBadge').textContent = contactsSnapshot.size;
        
        // Load real chart data
        loadRealChart(contactsSnapshot, portfolioSnapshot);
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load Real Chart with actual data
function loadRealChart(contactsSnapshot, portfolioSnapshot) {
    const ctx = document.getElementById('salesChart');
    if (!ctx) return;
    
    // Process data by month
    const monthlyData = {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    contactsSnapshot.forEach(doc => {
        const data = doc.data();
        if (data.createdAt) {
            const date = data.createdAt.toDate();
            const month = months[date.getMonth()];
            monthlyData[month] = (monthlyData[month] || 0) + 1;
        }
    });
    
    const chartData = months.map(month => monthlyData[month] || 0);
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Contacts Received',
                data: chartData,
                borderColor: '#6421FF',
                backgroundColor: 'rgba(100, 33, 255, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

// Reviews Management
async function loadReviews() {
    const reviewsList = document.getElementById('reviewsList');
    reviewsList.innerHTML = '<tr><td colspan="6" class="text-center">Loading...</td></tr>';
    
    try {
        const querySnapshot = await getDocs(collection(db, 'reviews'));
        if (querySnapshot.empty) {
            reviewsList.innerHTML = '<tr><td colspan="6" class="text-center">No reviews added yet</td></tr>';
            return;
        }
        
        reviewsList.innerHTML = '';
        querySnapshot.forEach((docSnap) => {
            const review = docSnap.data();
            reviewsList.innerHTML += `
                <tr>
                    <td>${review.clientName}</td>
                    <td>${review.position}</td>
                    <td>${review.reviewText.substring(0, 50)}...</td>
                    <td>${'⭐'.repeat(review.rating)}</td>
                    <td><img src="${review.imageUrl || 'https://via.placeholder.com/50'}" width="50" height="50" style="border-radius: 50%; object-fit: cover;"></td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="deleteReview('${docSnap.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error loading reviews:', error);
        reviewsList.innerHTML = '<tr><td colspan="6" class="text-center text-danger">Error loading reviews</td></tr>';
    }
}

// Add Review
window.addReview = async function() {
    const form = document.getElementById('addReviewForm');
    const formData = new FormData(form);
    
    try {
        await addDoc(collection(db, 'reviews'), {
            clientName: formData.get('clientName'),
            position: formData.get('position'),
            reviewText: formData.get('reviewText'),
            rating: parseInt(formData.get('rating')),
            portfolioId: formData.get('portfolioId') || null,
            imageUrl: formData.get('reviewImageUrl') || 'https://via.placeholder.com/100',
            createdAt: new Date()
        });
        
        showSuccessPopup('Review added successfully!');
        form.reset();
        loadReviews();
    } catch (error) {
        console.error('Error adding review:', error);
        showErrorPopup('Error adding review. Please try again.');
    }
}

// Add Portfolio
window.addPortfolio = async function() {
    const form = document.getElementById('addPortfolioForm');
    const formData = new FormData(form);
    
    try {
        let category = formData.get('category');
        if (category === '_new_') {
            category = formData.get('newCategory');
            if (!category) {
                showErrorPopup('Please enter a new tab name');
                return;
            }
        }
        
        await addDoc(collection(db, 'portfolio'), {
            projectName: formData.get('projectName'),
            category: category,
            client: formData.get('client'),
            date: formData.get('date'),
            description: formData.get('description'),
            fullDescription: formData.get('fullDescription') || formData.get('description'),
            technologies: formData.get('technologies') || '',
            imageUrl: formData.get('imageUrl'),
            createdAt: serverTimestamp()
        });
        
        showSuccessPopup('Project added successfully!');
        form.reset();
        document.getElementById('newCategoryInput').style.display = 'none';
        loadPortfolio();
    } catch (error) {
        console.error('Error adding project:', error);
        showErrorPopup('Error adding project. Please try again.');
    }
}

// Add Pricing
window.addPricing = async function() {
    const form = document.getElementById('addPricingForm');
    const formData = new FormData(form);
    
    try {
        const featuresString = formData.get('features');
        const featuresArray = featuresString.split(',').map(f => f.trim());
        
        await addDoc(collection(db, 'pricing'), {
            planName: formData.get('planName'),
            price: formData.get('price'),
            features: featuresArray,
            createdAt: serverTimestamp()
        });
        
        showSuccessPopup('Pricing plan added successfully!');
        form.reset();
        loadPricing();
    } catch (error) {
        console.error('Error adding pricing:', error);
        showErrorPopup('Error adding pricing plan. Please try again.');
    }
}

// Add Service
window.addService = async function() {
    const form = document.getElementById('addServiceForm');
    const formData = new FormData(form);
    
    try {
        await addDoc(collection(db, 'services'), {
            serviceName: formData.get('serviceName'),
            description: formData.get('description'),
            icon: formData.get('icon'),
            createdAt: serverTimestamp()
        });
        
        showSuccessPopup('Service added successfully!');
        form.reset();
        loadServices();
    } catch (error) {
        console.error('Error adding service:', error);
        showErrorPopup('Error adding service. Please try again.');
    }
}

// Add Blog
window.addBlog = async function() {
    const form = document.getElementById('addBlogForm');
    const formData = new FormData(form);
    
    try {
        await addDoc(collection(db, 'blog'), {
            title: formData.get('title'),
            author: formData.get('author'),
            date: formData.get('date'),
            category: formData.get('category'),
            excerpt: formData.get('excerpt'),
            content: formData.get('content'),
            imageUrl: formData.get('imageUrl'),
            createdAt: serverTimestamp()
        });
        
        showSuccessPopup('Blog post added successfully!');
        form.reset();
        loadBlog();
    } catch (error) {
        console.error('Error adding blog post:', error);
        showErrorPopup('Error adding blog post. Please try again.');
    }
}

// Delete Review
window.deleteReview = async function(id) {
    if (!confirm('Are you sure you want to delete this review?')) return;
    
    try {
        await deleteDoc(doc(db, 'reviews', id));
        showSuccessPopup('Review deleted successfully!');
        loadReviews();
    } catch (error) {
        console.error('Error deleting review:', error);
        showErrorPopup('Error deleting review.');
    }
}

// Portfolio Management
async function loadPortfolio() {
    const portfolioList = document.getElementById('portfolioList');
    portfolioList.innerHTML = '<tr><td colspan="6" class="text-center">Loading...</td></tr>';
    
    try {
        const querySnapshot = await getDocs(collection(db, 'portfolio'));
        if (querySnapshot.empty) {
            portfolioList.innerHTML = '<tr><td colspan="6" class="text-center">No projects added yet</td></tr>';
            return;
        }
        
        portfolioList.innerHTML = '';
        querySnapshot.forEach((docSnap) => {
            const project = docSnap.data();
            portfolioList.innerHTML += `
                <tr>
                    <td>${project.projectName}</td>
                    <td>${project.category}</td>
                    <td>${project.client}</td>
                    <td>${project.date}</td>
                    <td><img src="${project.imageUrl || 'https://via.placeholder.com/50'}" width="50" height="50"></td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="deleteProject('${docSnap.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error loading portfolio:', error);
    }
}

// Contact Management
async function loadContacts() {
    const contactsList = document.getElementById('contactsList');
    contactsList.innerHTML = '<tr><td colspan="7" class="text-center">Loading...</td></tr>';
    
    try {
        const querySnapshot = await getDocs(collection(db, 'contacts'));
        if (querySnapshot.empty) {
            contactsList.innerHTML = '<tr><td colspan="7" class="text-center">No contact inquiries yet</td></tr>';
            return;
        }
        
        contactsList.innerHTML = '';
        querySnapshot.forEach((docSnap) => {
            const contact = docSnap.data();
            const date = contact.createdAt && contact.createdAt.toDate ? contact.createdAt.toDate().toLocaleDateString() : 'N/A';
            contactsList.innerHTML += `
                <tr>
                    <td>${contact.name}</td>
                    <td>${contact.email}</td>
                    <td>${contact.phone}</td>
                    <td>${contact.subject}</td>
                    <td>${contact.message.substring(0, 30)}...</td>
                    <td>${date}</td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="deleteContact('${docSnap.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error loading contacts:', error);
        contactsList.innerHTML = '<tr><td colspan="7" class="text-center text-danger">Error loading contacts</td></tr>';
    }
}

window.deleteContact = async function(id) {
    if (!confirm('Are you sure you want to delete this contact?')) return;
    
    try {
        await deleteDoc(doc(db, 'contacts', id));
        showSuccessPopup('Contact deleted successfully!');
        loadContacts();
        loadDashboardStats();
    } catch (error) {
        console.error('Error deleting contact:', error);
        showErrorPopup('Error deleting contact.');
    }
}

window.deleteProject = async function(id) {
    if (!confirm('Are you sure you want to delete this project?')) return;
    
    try {
        await deleteDoc(doc(db, 'portfolio', id));
        showSuccessPopup('Project deleted successfully!');
        loadPortfolio();
    } catch (error) {
        console.error('Error deleting project:', error);
        showErrorPopup('Error deleting project.');
    }
}

// Load Pricing
async function loadPricing() {
    const pricingList = document.getElementById('pricingList');
    pricingList.innerHTML = '<tr><td colspan="4" class="text-center">Loading...</td></tr>';
    
    try {
        const querySnapshot = await getDocs(collection(db, 'pricing'));
        if (querySnapshot.empty) {
            pricingList.innerHTML = '<tr><td colspan="4" class="text-center">No pricing plans added yet</td></tr>';
            return;
        }
        
        pricingList.innerHTML = '';
        querySnapshot.forEach((docSnap) => {
            const plan = docSnap.data();
            const features = Array.isArray(plan.features) ? plan.features.join(', ') : plan.features;
            pricingList.innerHTML += `
                <tr>
                    <td>${plan.planName}</td>
                    <td>${plan.price}</td>
                    <td>${features}</td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="deletePricing('${docSnap.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error loading pricing:', error);
    }
}

window.deletePricing = async function(id) {
    if (!confirm('Are you sure you want to delete this pricing plan?')) return;
    
    try {
        await deleteDoc(doc(db, 'pricing', id));
        showSuccessPopup('Pricing plan deleted successfully!');
        loadPricing();
    } catch (error) {
        console.error('Error deleting pricing:', error);
        showErrorPopup('Error deleting pricing plan.');
    }
}

// Load Services
async function loadServices() {
    const servicesList = document.getElementById('servicesList');
    servicesList.innerHTML = '<tr><td colspan="4" class="text-center">Loading...</td></tr>';
    
    try {
        const querySnapshot = await getDocs(collection(db, 'services'));
        if (querySnapshot.empty) {
            servicesList.innerHTML = '<tr><td colspan="4" class="text-center">No services added yet</td></tr>';
            return;
        }
        
        servicesList.innerHTML = '';
        querySnapshot.forEach((docSnap) => {
            const service = docSnap.data();
            servicesList.innerHTML += `
                <tr>
                    <td>${service.serviceName}</td>
                    <td>${service.description}</td>
                    <td><i class="${service.icon}"></i> ${service.icon}</td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="deleteService('${docSnap.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error loading services:', error);
    }
}

window.deleteService = async function(id) {
    if (!confirm('Are you sure you want to delete this service?')) return;
    
    try {
        await deleteDoc(doc(db, 'services', id));
        showSuccessPopup('Service deleted successfully!');
        loadServices();
    } catch (error) {
        console.error('Error deleting service:', error);
        showErrorPopup('Error deleting service.');
    }
}

// Load Blog
async function loadBlog() {
    const blogList = document.getElementById('blogList');
    blogList.innerHTML = '<tr><td colspan="5" class="text-center">Loading...</td></tr>';
    
    try {
        const querySnapshot = await getDocs(collection(db, 'blog'));
        if (querySnapshot.empty) {
            blogList.innerHTML = '<tr><td colspan="5" class="text-center">No blog posts added yet</td></tr>';
            return;
        }
        
        blogList.innerHTML = '';
        querySnapshot.forEach((docSnap) => {
            const blog = docSnap.data();
            blogList.innerHTML += `
                <tr>
                    <td>${blog.title}</td>
                    <td>${blog.author}</td>
                    <td>${blog.date}</td>
                    <td>${blog.category}</td>
                    <td>
                        <button class="btn btn-sm btn-danger" onclick="deleteBlog('${docSnap.id}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (error) {
        console.error('Error loading blog:', error);
    }
}

window.deleteBlog = async function(id) {
    if (!confirm('Are you sure you want to delete this blog post?')) return;
    
    try {
        await deleteDoc(doc(db, 'blog', id));
        showSuccessPopup('Blog post deleted successfully!');
        loadBlog();
    } catch (error) {
        console.error('Error deleting blog:', error);
        showErrorPopup('Error deleting blog post.');
    }
}

// Save About
window.saveAbout = async function() {
    try {
        await setDoc(doc(db, 'settings', 'about'), {
            title: document.getElementById('aboutTitle').value,
            description: document.getElementById('aboutDescription').value,
            videoUrl: document.getElementById('aboutVideo').value,
            feature1: document.getElementById('aboutFeature1').value,
            feature2: document.getElementById('aboutFeature2').value
        });
        showSuccessPopup('About page updated successfully!');
    } catch (error) {
        console.error('Error saving about:', error);
        showErrorPopup('Error saving about page.');
    }
}

// Save Footer
window.saveFooter = async function() {
    try {
        await setDoc(doc(db, 'settings', 'footer'), {
            description: document.getElementById('footerDescription').value,
            address: document.getElementById('footerAddress').value,
            phone: document.getElementById('footerPhone').value,
            email: document.getElementById('footerEmail').value,
            hours: document.getElementById('footerHours').value,
            facebook: document.getElementById('footerFacebook').value,
            twitter: document.getElementById('footerTwitter').value,
            linkedin: document.getElementById('footerLinkedin').value
        });
        showSuccessPopup('Footer settings updated successfully!');
    } catch (error) {
        console.error('Error saving footer:', error);
        showErrorPopup('Error saving footer settings.');
    }
}

// Save Navbar
window.saveNavbar = async function() {
    try {
        await setDoc(doc(db, 'settings', 'navbar'), {
            phone: document.getElementById('navbarPhone').value,
            promo: document.getElementById('navbarPromo').value
        });
        showSuccessPopup('Navbar settings updated successfully!');
    } catch (error) {
        console.error('Error saving navbar:', error);
        showErrorPopup('Error saving navbar settings.');
    }
}

// Save Social Media Settings
window.saveSocialSettings = async function() {
    try {
        await setDoc(doc(db, 'settings', 'social'), {
            facebook: document.getElementById('socialFacebook').value,
            twitter: document.getElementById('socialTwitter').value,
            linkedin: document.getElementById('socialLinkedin').value,
            instagram: document.getElementById('socialInstagram').value,
            youtube: document.getElementById('socialYoutube').value
        });
        showSuccessPopup('Social media settings updated successfully!');
    } catch (error) {
        console.error('Error saving social settings:', error);
        showErrorPopup('Error saving social media settings.');
    }
}

// Load Social Settings
async function loadSocialSettings() {
    try {
        const docRef = doc(db, 'settings', 'social');
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
            const data = docSnap.data();
            document.getElementById('socialFacebook').value = data.facebook || '';
            document.getElementById('socialTwitter').value = data.twitter || '';
            document.getElementById('socialLinkedin').value = data.linkedin || '';
            document.getElementById('socialInstagram').value = data.instagram || '';
            document.getElementById('socialYoutube').value = data.youtube || '';
        }
    } catch (error) {
        console.error('Error loading social settings:', error);
    }
}

// Logout function
window.logout = async function() {
    try {
        await signOut(auth);
        window.location.href = 'login.html';
    } catch (error) {
        console.error('Error logging out:', error);
    }
}

// Success/Error Popups
function showSuccessPopup(message) {
    const popup = document.createElement('div');
    popup.style.cssText = `
        position: fixed; top: 20px; right: 20px; z-index: 9999;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white; padding: 20px 30px; border-radius: 10px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        animation: slideIn 0.3s ease-out;
        font-family: 'Inter', sans-serif;
    `;
    popup.innerHTML = `
        <div style="display: flex; align-items: center; gap: 15px;">
            <i class="fas fa-check-circle" style="font-size: 24px;"></i>
            <span style="font-size: 16px; font-weight: 500;">${message}</span>
        </div>
    `;
    
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(400px); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    document.body.appendChild(popup);
    
    setTimeout(() => {
        popup.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => popup.remove(), 300);
    }, 3000);
}

function showErrorPopup(message) {
    const popup = document.createElement('div');
    popup.style.cssText = `
        position: fixed; top: 20px; right: 20px; z-index: 9999;
        background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        color: white; padding: 20px 30px; border-radius: 10px;
        box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        animation: slideIn 0.3s ease-out;
        font-family: 'Inter', sans-serif;
    `;
    popup.innerHTML = `
        <div style="display: flex; align-items: center; gap: 15px;">
            <i class="fas fa-exclamation-circle" style="font-size: 24px;"></i>
            <span style="font-size: 16px; font-weight: 500;">${message}</span>
        </div>
    `;
    document.body.appendChild(popup);
    
    setTimeout(() => {
        popup.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => popup.remove(), 300);
    }, 3000);
}

// Page data loader
function loadPageData(page) {
    switch(page) {
        case 'dashboard':
            loadDashboardStats();
            break;
        case 'reviews':
            loadReviews();
            break;
        case 'portfolio':
            loadPortfolio();
            break;
        case 'pricing':
            loadPricing();
            break;
        case 'services':
            loadServices();
            break;
        case 'blog':
            loadBlog();
            break;
        case 'contacts':
            loadContacts();
            break;
        case 'social':
            loadSocialSettings();
            break;
    }
}

// Load portfolio projects into review dropdown
async function loadPortfolioForReviews() {
    const select = document.getElementById('reviewPortfolioSelect');
    if (!select) return;
    
    try {
        const querySnapshot = await getDocs(collection(db, 'portfolio'));
        select.innerHTML = '<option value="">General Review (Not linked to specific project)</option>';
        
        querySnapshot.forEach((docSnap) => {
            const project = docSnap.data();
            const option = document.createElement('option');
            option.value = docSnap.id;
            option.textContent = `${project.projectName} (${project.category})`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading portfolio for reviews:', error);
    }
}

// Handle category dropdown change
document.addEventListener('DOMContentLoaded', function() {
    loadDashboardStats();
    
    const categorySelect = document.getElementById('portfolioCategorySelect');
    if (categorySelect) {
        categorySelect.addEventListener('change', function() {
            const newCategoryInput = document.getElementById('newCategoryInput');
            if (this.value === '_new_') {
                newCategoryInput.style.display = 'block';
                newCategoryInput.required = true;
            } else {
                newCategoryInput.style.display = 'none';
                newCategoryInput.required = false;
            }
        });
    }
    
    const addReviewModal = document.getElementById('addReviewModal');
    if (addReviewModal) {
        addReviewModal.addEventListener('show.bs.modal', function () {
            loadPortfolioForReviews();
        });
    }
});
