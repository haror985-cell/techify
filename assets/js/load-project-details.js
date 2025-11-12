
// Load project details from Firebase
async function loadProjectDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const projectId = urlParams.get('id');
    
    // If no ID, keep static e-commerce project
    if (!projectId || !document.querySelector('.project-details-area')) return;
    
    try {
        if (typeof firebase === 'undefined') return;
        
        const db = firebase.firestore();
        const doc = await db.collection('portfolio').doc(projectId).get();
        
        if (!doc.exists) {
            console.log('Project not found');
            return;
        }
        
        const project = doc.data();
        
        // Update project details page
        const detailsThumb = document.querySelector('.project-details-thumb img');
        if (detailsThumb) detailsThumb.src = project.imageUrl;
        
        // Update meta information
        const metaWrapper = document.querySelector('.project-details-meta .meta-wrapper');
        if (metaWrapper) {
            metaWrapper.innerHTML = `
                <div class="meta-box">
                    <div class="icon"><i class="fa-solid fa-user"></i></div>
                    <div class="content">
                        <p class="title">Clients:</p>
                        <p class="text">${project.client}</p>
                    </div>
                </div>
                <div class="meta-box">
                    <div class="icon"><i class="fa-solid fa-layer-group"></i></div>
                    <div class="content">
                        <p class="title">Category:</p>
                        <p class="text">${project.category}</p>
                    </div>
                </div>
                <div class="meta-box">
                    <div class="icon"><i class="fa-solid fa-calendar-days"></i></div>
                    <div class="content">
                        <p class="title">Date:</p>
                        <p class="text">${project.date}</p>
                    </div>
                </div>
                ${project.technologies ? `
                <div class="meta-box">
                    <div class="icon"><i class="fa-solid fa-code"></i></div>
                    <div class="content">
                        <p class="title">Technologies:</p>
                        <p class="text">${project.technologies}</p>
                    </div>
                </div>` : ''}
            `;
        }
        
        // Update title and description
        const infoTitle = document.querySelector('.proeject-details-info .info-title');
        if (infoTitle) infoTitle.textContent = project.projectName;
        
        const infoText = document.querySelectorAll('.proeject-details-info .text-wrapper .text');
        if (infoText.length > 0 && project.fullDescription) {
            infoText[0].textContent = project.fullDescription;
        } else if (infoText.length > 0) {
            infoText[0].textContent = project.description;
        }
        
    } catch (error) {
        console.error('Error loading project details:', error);
    }
}

// Load when page is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadProjectDetails);
} else {
    loadProjectDetails();
}
