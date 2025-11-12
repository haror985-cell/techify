
import { db, collection, getDocs } from './firebase-config.js';

async function loadReviewsToWebsite() {
    const reviewsContainer = document.querySelector('.testimonial-wrapper');
    if (!reviewsContainer) return;
    
    try {
        const querySnapshot = await getDocs(collection(db, 'reviews'));
        if (querySnapshot.empty) return;
        
        reviewsContainer.innerHTML = '<div class="swiper-wrapper">';
        
        querySnapshot.forEach((doc) => {
            const review = doc.data();
            reviewsContainer.innerHTML += `
                <div class="swiper-slide">
                    <div class="testimonial-box">
                        <div class="rating">
                            ${'<i class="fa-solid fa-star"></i>'.repeat(review.rating)}
                        </div>
                        <div class="text-wrapper">
                            <p class="text">"${review.reviewText}"</p>
                        </div>
                        <div class="author-box">
                            <div class="author">
                                <div class="avatar">
                                    <img src="${review.imageUrl}" alt="${review.clientName}">
                                </div>
                                <div class="meta">
                                    <h3 class="name">${review.clientName}</h3>
                                    <span class="post">${review.position}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        
        reviewsContainer.innerHTML += '</div>';
    } catch (error) {
        console.error('Error loading reviews:', error);
    }
}

// Load when page is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadReviewsToWebsite);
} else {
    loadReviewsToWebsite();
}
