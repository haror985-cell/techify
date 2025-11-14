
// Load individual portfolio/service details
import { db } from './firebase-config.js';
import { doc, getDoc } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';

async function loadServiceDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const projectId = urlParams.get('id');
    
    if (!projectId) {
        console.log('No project ID provided');
        return;
    }
    
    try {
        const docRef = doc(db, 'portfolio', projectId);
        const docSnap = await getDoc(docRef);
        
        if (!docSnap.exists()) {
            console.log('Project not found');
            return;
        }
        
        const project = docSnap.data();
        
        // Update page title
        document.title = `${project.projectName} - DropTechify`;
        
        // Update breadcrumb
        const breadcrumbTitle = document.querySelector('.breadcrumb-title');
        if (breadcrumbTitle) {
            breadcrumbTitle.textContent = project.projectName;
        }
        
        // Update main content
        const sectionTitle = document.querySelector('.service-details-content .section-title');
        if (sectionTitle) {
            sectionTitle.textContent = project.projectName;
        }
        
        // Update description
        const textHighlight = document.querySelector('.text-wrapper .text.highlight');
        if (textHighlight) {
            textHighlight.textContent = project.description;
        }
        
        const textNormal = document.querySelector('.text-wrapper .text:not(.highlight)');
        if (textNormal) {
            textNormal.textContent = project.fullDescription || project.description;
        }
        
        // Update image
        const detailsThumb = document.querySelector('.service-details-thumb img');
        if (detailsThumb) {
            detailsThumb.src = project.imageUrl || 'assets/imgs/gallery/gallery-32.html';
            detailsThumb.alt = project.projectName;
        }
        
        // Update key service list
        const serviceList = document.querySelector('.service-list');
        if (serviceList && project.technologies) {
            const techArray = project.technologies.split(',').map(t => t.trim());
            serviceList.innerHTML = techArray.map(tech => 
                `<li><i class="fa-solid fa-octagon-check"></i>${tech}</li>`
            ).join('');
        }
        
        // Update subtitle with category
        const subtitle = document.querySelector('.section-subtitle .text');
        if (subtitle) {
            subtitle.textContent = project.category || 'Portfolio Project';
        }
        
        // Add client and date info if available
        const keyServiceContent = document.querySelector('.key-service-content');
        if (keyServiceContent && project.client) {
            const clientInfo = document.createElement('p');
            clientInfo.className = 'text';
            clientInfo.style.marginTop = '20px';
            clientInfo.innerHTML = `<strong>Client:</strong> ${project.client}<br><strong>Completed:</strong> ${project.date || 'Recently'}`;
            keyServiceContent.appendChild(clientInfo);
        }
        
    } catch (error) {
        console.error('Error loading service details:', error);
    }
}

// Load on page ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadServiceDetails);
} else {
    loadServiceDetails();
}
