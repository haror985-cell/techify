
// Load portfolio projects to service.html page from Firebase
import { db } from './firebase-config.js';
import { collection, getDocs, query, orderBy, limit } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

async function loadServicePortfolio() {
    const portfolioWrapper = document.querySelector('.services-4-wrapper');
    if (!portfolioWrapper) return;
    
    try {
        const q = query(collection(db, 'portfolio'), orderBy('createdAt', 'desc'), limit(6));
        const querySnapshot = await getDocs(q);
        
        // Clear all existing static items
        portfolioWrapper.innerHTML = '';
        
        if (querySnapshot.empty) {
            portfolioWrapper.innerHTML = '<div class="col-12 text-center"><p>No portfolio items available yet.</p></div>';
            return;
        }
        
        querySnapshot.forEach((doc) => {
            const project = doc.data();
            
            const serviceBox = document.createElement('div');
            serviceBox.className = 'service-4-box fade-anim';
            serviceBox.innerHTML = `
                <div class="content">
                    <h3 class="title"><a href="service-details.html?id=${doc.id}">${project.projectName}</a></h3>
                    <p class="text">${project.description || 'View our latest project details and technologies used.'}</p>
                </div>
                <div class="thumb">
                    <a href="service-details.html?id=${doc.id}">
                        <img src="${project.imageUrl || 'assets/imgs/service/service-7.html'}" alt="${project.projectName}">
                    </a>
                </div>
                <ul class="feature-list">
                    <li><i class="fa-regular fa-shield-check"></i>Client: ${project.client || 'Confidential'}</li>
                    <li><i class="fa-regular fa-shield-check"></i>Date: ${project.date || 'Recently Completed'}</li>
                    <li><i class="fa-regular fa-shield-check"></i>Category: ${project.category || 'Custom Development'}</li>
                </ul>
                <div class="btn-wrapper">
                    <a href="service-details.html?id=${doc.id}" class="rr-btn">
                        <span class="btn-wrap">
                            <span class="text-one">Read More <i class="fa-solid fa-arrow-right"></i></span>
                            <span class="text-two">Read More <i class="fa-solid fa-arrow-right"></i></span>
                        </span>
                    </a>
                </div>
            `;
            
            portfolioWrapper.appendChild(serviceBox);
        });
        
        console.log('Portfolio loaded on service page successfully');
    } catch (error) {
        console.error('Error loading portfolio:', error);
    }
}

// Load on page ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadServicePortfolio);
} else {
    loadServicePortfolio();
}
