
// Load portfolio projects to projects.html page from Firebase
async function loadPortfolioPage() {
    const portfolioWrapper = document.querySelector('.project-3-wrapper');
    if (!portfolioWrapper) return;
    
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
        
        querySnapshot.forEach((doc) => {
            const project = doc.data();
            
            const projectBox = document.createElement('div');
            projectBox.className = 'project-3-box fade-anim';
            projectBox.innerHTML = `
                <div class="area-bg">
                    <img src="assets/imgs/shape/shape-23.html" alt="image">
                </div>
                <div class="thumb">
                    <a href="project-details.html?id=${doc.id}"><img src="${project.imageUrl || 'assets/imgs/project/project-1.webp'}" alt="${project.projectName}"></a>
                </div>
                <div class="content-wrapper">
                    <div class="content">
                        <h3 class="title"><a href="project-details.html?id=${doc.id}">${project.projectName}</a></h3>
                        <div class="btn-wrapper">
                            <a href="project-details.html?id=${doc.id}" class="rr-btn">
                                <span class="btn-wrap">
                                    <span class="text-one">View Project <i class="fa-solid fa-arrow-right"></i></span>
                                    <span class="text-two">View Project <i class="fa-solid fa-arrow-right"></i></span>
                                </span>
                            </a>
                        </div>
                    </div>
                </div>
            `;
            
            portfolioWrapper.appendChild(projectBox);
        });
        
    } catch (error) {
        console.error('Error loading portfolio page:', error);
    }
}

// Load when page is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadPortfolioPage);
} else {
    loadPortfolioPage();
}
