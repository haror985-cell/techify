
import { db, collection, addDoc } from './firebase-config.js';

document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.querySelector('.main-contact-wrap form');
    if (!contactForm) return;
    
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        
        try {
            await addDoc(collection(db, 'contacts'), {
                name: formData.get('Name'),
                email: formData.get('Email'),
                phone: formData.get('Phone'),
                subject: formData.get('category'),
                message: formData.get('message'),
                createdAt: new Date()
            });
            
            alert('Thank you! Your message has been sent successfully.');
            this.reset();
        } catch (error) {
            console.error('Error submitting form:', error);
            alert('Sorry, there was an error. Please try again.');
        }
    });
});
