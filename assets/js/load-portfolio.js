
// Load portfolio projects from Firebase
async function loadPortfolioToWebsite() {
    const portfolioContainer = document.querySelector('#b1-tab-pane .project-wrapper .swiper-wrapper');
    if (!portfolioContainer) return;
    
    try {
        if (typeof firebase === 'undefined') {
            console.log('Firebase not loaded, keeping static portfolio');
            return;
        }
        
        const db = firebase.firestore();
        const querySnapshot = await db.collection('portfolio').orderBy('createdAt', 'desc').get();
        
        if (querySnapshot.empty) {
            console.log('No portfolio items in database');
            return;
        }
        
        let count = 1; // Start from 1 because e-commerce is already there
        
        querySnapshot.forEach((doc) => {
            const project = doc.data();
            count++;
            
            const slide = document.createElement('div');
            slide.className = 'swiper-slide';
            slide.innerHTML = `
                <div class="project-box">
                    <div class="thumb">
                        <a href="project-details.html?id=${doc.id}"><img src="${project.imageUrl || 'assets/imgs/project/project-1.webp'}" alt="${project.projectName}"></a>
                    </div>
                    <div class="content-wrapper">
                        <div class="content">
                            <h3 class="title"><a href="project-details.html?id=${doc.id}">${project.projectName}</a></h3>
                            <p class="text">${project.description}</p>
                            <a href="project-details.html?id=${doc.id}" class="rr-btn">
                                <span class="btn-wrap">
                                    <span class="text-one">Read More</span>
                                    <span class="text-two">Read More</span>
                                </span>
                            </a>
                        </div>
                    </div>
                </div>
            `;
            
            portfolioContainer.appendChild(slide);
        });
        
        // Update count in all tabs
        document.querySelectorAll('.tab-btn .number').forEach(numSpan => {
            numSpan.textContent = `(${count})`;
        });
        
        // Reinitialize Swiper
        const swiperElement = document.querySelector('.project-active');
        if (swiperElement && window.Swiper) {
            new Swiper('.project-active', {
                slidesPerView: 1,
                spaceBetween: 30,
                loop: count > 1,
                breakpoints: {
                    768: {
                        slidesPerView: 2,
                    },
                    1024: {
                        slidesPerView: 3,
                    }
                }
            });
        }
        
    } catch (error) {
        console.error('Error loading portfolio:', error);
    }
}

// Load when page is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadPortfolioToWebsite);
} else {
    loadPortfolioToWebsite();
}
