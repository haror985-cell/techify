
// Load blog posts from Firebase
async function loadBlogToWebsite() {
    const blogContainer = document.querySelector('.blog-list-wrapper');
    if (!blogContainer) return;
    
    try {
        if (typeof firebase === 'undefined') {
            console.log('Firebase not loaded, keeping static blogs');
            return;
        }
        
        const db = firebase.firestore();
        const querySnapshot = await db.collection('blog').orderBy('createdAt', 'desc').get();
        
        if (querySnapshot.empty) {
            console.log('No blog posts in database');
            return;
        }
        
        blogContainer.innerHTML = '';
        
        querySnapshot.forEach((doc) => {
            const blog = doc.data();
            
            const article = document.createElement('article');
            article.className = 'blog-4 fade-anim';
            article.innerHTML = `
                <div class="thumb">
                    <a href="blog-details.html?id=${doc.id}"><img src="${blog.imageUrl || 'assets/imgs/blog/blog-11.html'}" alt="${blog.title}"></a>
                </div>
                <div class="content">
                    <div class="meta">
                        <span class="date"><i class="fa-regular fa-calendar"></i>${blog.date}</span>
                        <span class="author"><i class="fa-regular fa-user"></i>by ${blog.author}</span>
                    </div>
                    <h2 class="title"><a href="blog-details.html?id=${doc.id}">${blog.title}</a></h2>
                    <p class="text">${blog.excerpt}</p>
                    <a href="blog-details.html?id=${doc.id}" class="rr-btn">
                        <span class="btn-wrap">
                            <span class="text-one">Read Details <i class="fa-solid fa-angles-right"></i></span>
                            <span class="text-two">Read Details <i class="fa-solid fa-angles-right"></i></span>
                        </span>
                    </a>
                </div>
            `;
            
            blogContainer.appendChild(article);
        });
        
    } catch (error) {
        console.error('Error loading blog posts:', error);
    }
}

// Load blog details if on details page
async function loadBlogDetails() {
    const urlParams = new URLSearchParams(window.location.search);
    const blogId = urlParams.get('id');
    
    if (!blogId || !document.querySelector('.blog-details')) return;
    
    try {
        if (typeof firebase === 'undefined') return;
        
        const db = firebase.firestore();
        const doc = await db.collection('blog').doc(blogId).get();
        
        if (!doc.exists) {
            console.log('Blog post not found');
            return;
        }
        
        const blog = doc.data();
        
        // Update blog details page
        const blogDetails = document.querySelector('.blog-details');
        if (blogDetails) {
            const thumb = blogDetails.querySelector('.thumb img');
            if (thumb) thumb.src = blog.imageUrl;
            
            const date = blogDetails.querySelector('.meta .date');
            if (date) date.innerHTML = `<i class="fa-regular fa-calendar"></i>${blog.date}`;
            
            const author = blogDetails.querySelector('.meta .author');
            if (author) author.innerHTML = `<i class="fa-regular fa-user"></i>by ${blog.author}`;
            
            const title = blogDetails.querySelector('.blog-title');
            if (title) title.textContent = blog.title;
            
            const content = blogDetails.querySelector('.text-wrapper .text');
            if (content) content.textContent = blog.content;
        }
        
    } catch (error) {
        console.error('Error loading blog details:', error);
    }
}

// Load when page is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        loadBlogToWebsite();
        loadBlogDetails();
    });
} else {
    loadBlogToWebsite();
    loadBlogDetails();
}
