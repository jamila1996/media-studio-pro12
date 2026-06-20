// ============================================
// 1. DOM ELEMENTS
// ============================================
const tabs = document.querySelectorAll('.tab-btn');
const tabContents = {
    video: document.getElementById('videoTab'),
    image: document.getElementById('imageTab'),
    storyboard: document.getElementById('storyboardTab')
};

// Video elements
const videoPrompt = document.getElementById('videoPrompt');
const videoModel = document.getElementById('videoModel');
const videoDuration = document.getElementById('videoDuration');
const videoAspect = document.getElementById('videoAspect');
const videoResolution = document.getElementById('videoResolution');
const videoAudio = document.getElementById('videoAudio');
const generateVideoBtn = document.getElementById('generateVideoBtn');
const videoResults = document.getElementById('videoResults');
const videoPlayer = document.getElementById('videoPlayer');
const downloadVideoBtn = document.getElementById('downloadVideoBtn');
const resetVideoBtn = document.getElementById('resetVideoBtn');

// Image elements
const imagePrompt = document.getElementById('imagePrompt');
const imageModel = document.getElementById('imageModel');
const imageSize = document.getElementById('imageSize');
const imageUpscale = document.getElementById('imageUpscale');
const generateImageBtn = document.getElementById('generateImageBtn');
const imageResults = document.getElementById('imageResults');
const imageDisplay = document.getElementById('imageDisplay');
const downloadImageBtn = document.getElementById('downloadImageBtn');
const resetImageBtn = document.getElementById('resetImageBtn');

// Storyboard elements
const storyPrompt = document.getElementById('storyPrompt');
const storyCharacters = document.getElementById('storyCharacters');
const storyScenes = document.getElementById('storyScenes');
const storyStyle = document.getElementById('storyStyle');
const storyConsistent = document.getElementById('storyConsistent');
const generateStoryBtn = document.getElementById('generateStoryBtn');
const storyResults = document.getElementById('storyResults');
const storyScenesContainer = document.getElementById('storyScenesContainer');
const exportStoryBtn = document.getElementById('exportStoryBtn');

// Shared elements
const loadingIndicator = document.getElementById('loadingIndicator');
const loadingText = document.getElementById('loadingText');
const statusMessage = document.getElementById('statusMessage');

// ============================================
// 2. TAB SWITCHING
// ============================================
tabs.forEach(tab => {
    tab.addEventListener('click', () => {
        // Update tab buttons
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        // Update tab content
        const tabId = tab.dataset.tab;
        Object.keys(tabContents).forEach(key => {
            tabContents[key].classList.toggle('active', key === tabId);
        });
        
        // Hide results
        videoResults.style.display = 'none';
        imageResults.style.display = 'none';
        storyResults.style.display = 'none';
        hideStatus();
    });
});

// ============================================
// 3. VIDEO GENERATION
// ============================================
generateVideoBtn.addEventListener('click', async () => {
    const prompt = videoPrompt.value.trim();
    if (!prompt) {
        showStatus('Please describe the video you want to create.', 'error');
        return;
    }

    showLoading('🎥 Generating video... This takes 1-2 minutes');
    
    try {
        const settings = {
            model: videoModel.value,
            seconds: parseInt(videoDuration.value),
            aspect_ratio: videoAspect.value,
            size: videoResolution.value,
            generate_audio: videoAudio.checked
        };

        console.log('🎬 Generating video with settings:', settings);
        
        const videoElement = await puter.ai.txt2vid(prompt, settings);
        
        videoPlayer.src = videoElement.src;
        videoResults.style.display = 'block';
        await videoPlayer.play();
        
        showStatus('✅ Video generated successfully! Click download to save.', 'success');
    } catch (error) {
        console.error('❌ Video generation error:', error);
        showStatus(`❌ Error: ${error.message || 'Generation failed'}`, 'error');
    } finally {
        hideLoading();
    }
});

// ============================================
// 4. IMAGE GENERATION
// ============================================
generateImageBtn.addEventListener('click', async () => {
    const prompt = imagePrompt.value.trim();
    if (!prompt) {
        showStatus('Please describe the image you want to create.', 'error');
        return;
    }

    showLoading('🎨 Generating image... This takes 10-30 seconds');
    
    try {
        const settings = {
            model: imageModel.value,
            size: imageSize.value
        };

        console.log('🖼️ Generating image with settings:', settings);
        
        const imageElement = await puter.ai.txt2img(prompt, settings);
        
        imageDisplay.src = imageElement.src;
        imageResults.style.display = 'block';
        
        showStatus('✅ Image generated successfully! Click download to save.', 'success');
    } catch (error) {
        console.error('❌ Image generation error:', error);
        showStatus(`❌ Error: ${error.message || 'Generation failed'}`, 'error');
    } finally {
        hideLoading();
    }
});

// ============================================
// 5. STORYBOARD GENERATOR
// ============================================
generateStoryBtn.addEventListener('click', async () => {
    const prompt = storyPrompt.value.trim();
    const characters = storyCharacters.value.split(',').map(c => c.trim()).filter(c => c);
    const numScenes = parseInt(storyScenes.value);
    const style = storyStyle.value;
    const consistent = storyConsistent.checked;

    if (!prompt) {
        showStatus('Please describe your story.', 'error');
        return;
    }

    if (characters.length === 0) {
        showStatus('Please add at least one character.', 'error');
        return;
    }

    showLoading('📖 Generating storyboard... This takes 2-4 minutes');
    storyResults.style.display = 'none';
    
    try {
        // Generate scenes with consistent characters
        const scenes = await generateStoryScenes(prompt, characters, numScenes, style, consistent);
        
        displayStoryboard(scenes);
        storyResults.style.display = 'block';
        showStatus('✅ Storyboard generated successfully!', 'success');
    } catch (error) {
        console.error('❌ Storyboard generation error:', error);
        showStatus(`❌ Error: ${error.message || 'Generation failed'}`, 'error');
    } finally {
        hideLoading();
    }
});

// ============================================
// 6. STORYBOARD HELPERS
// ============================================
async function generateStoryScenes(story, characters, numScenes, style, consistent) {
    const scenes = [];
    const characterDescriptions = characters.join(', ');
    
    for (let i = 0; i < numScenes; i++) {
        // Generate scene description
        const scenePrompt = `Scene ${i+1} of ${numScenes} for story: "${story}". 
            Characters: ${characterDescriptions}. 
            Style: ${style}. 
            ${consistent ? 'Keep characters consistent.' : 'Different characters.'}
            Describe this scene in detail for image generation.`;
        
        // Generate scene image
        const imagePrompt = `${scenePrompt} Style: ${style}, cinematic, high quality`;
        let imageUrl = null;
        
        try {
            const imgElement = await puter.ai.txt2img(imagePrompt, {
                model: 'gpt-image-2',
                size: '1024x1024'
            });
            imageUrl = imgElement.src;
        } catch (e) {
            console.warn('Image generation failed for scene', i, e);
            imageUrl = null;
        }
        
        scenes.push({
            number: i + 1,
            description: scenePrompt,
            image: imageUrl,
            characters: characters
        });
        
        // Small delay between generations to avoid rate limits
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    return scenes;
}

function displayStoryboard(scenes) {
    storyScenesContainer.innerHTML = '';
    
    scenes.forEach(scene => {
        const div = document.createElement('div');
        div.className = 'story-scene';
        div.innerHTML = `
            <h4>📖 Scene ${scene.number}</h4>
            <p><strong>Description:</strong> ${scene.description}</p>
            <p><strong>Characters:</strong> ${scene.characters.join(', ')}</p>
            ${scene.image ? `<img src="${scene.image}" class="scene-image" alt="Scene ${scene.number}">` : '<p>⚠️ Image generation failed for this scene</p>'}
        `;
        storyScenesContainer.appendChild(div);
    });
}

// ============================================
// 7. DOWNLOAD FUNCTIONS
// ============================================
downloadVideoBtn.addEventListener('click', () => {
    const url = videoPlayer.src;
    if (url) {
        const link = document.createElement('a');
        link.href = url;
        link.download = `video_${Date.now()}.mp4`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
});

downloadImageBtn.addEventListener('click', () => {
    const url = imageDisplay.src;
    if (url) {
        const link = document.createElement('a');
        link.href = url;
        link.download = `image_${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
});

exportStoryBtn.addEventListener('click', () => {
    const scenes = document.querySelectorAll('.story-scene');
    if (!scenes.length) return;
    
    let html = '<h1>📖 Storyboard Export</h1><hr>';
    scenes.forEach(scene => {
        html += scene.outerHTML;
    });
    
    const blob = new Blob([html], {type: 'text/html'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `storyboard_${Date.now()}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
});

// ============================================
// 8. RESET FUNCTIONS
// ============================================
resetVideoBtn.addEventListener('click', () => {
    videoResults.style.display = 'none';
    videoPlayer.src = '';
});

resetImageBtn.addEventListener('click', () => {
    imageResults.style.display = 'none';
    imageDisplay.src = '';
});

// ============================================
// 9. UI HELPERS
// ============================================
function showLoading(message) {
    loadingIndicator.style.display = 'block';
    loadingText.textContent = message;
    generateVideoBtn.disabled = true;
    generateImageBtn.disabled = true;
    generateStoryBtn.disabled = true;
    hideStatus();
}

function hideLoading() {
    loadingIndicator.style.display = 'none';
    generateVideoBtn.disabled = false;
    generateImageBtn.disabled = false;
    generateStoryBtn.disabled = false;
}

function showStatus(message, type = 'info') {
    statusMessage.textContent = message;
    statusMessage.className = `status ${type}`;
    statusMessage.style.display = 'block';
}

function hideStatus() {
    statusMessage.style.display = 'none';
    statusMessage.className = 'status';
}

// ============================================
// 10. CHECK PUTER.JS
// ============================================
async function checkPuter() {
    try {
        if (typeof puter !== 'undefined') {
            console.log('✅ Puter.js loaded successfully!');
            showStatus('✅ Ready! Choose a tab and generate your media.', 'success');
        } else {
            showStatus('⚠️ Puter.js failed to load. Please refresh the page.', 'error');
        }
    } catch (error) {
        console.error('⚠️ Puter.js check failed:', error);
    }
}

checkPuter();

console.log('🎬 AI Media Studio Pro loaded!');
console.log('📌 Features: Video, Image, Storyboard Generation');
console.log('💡 Users pay for their own usage. You pay $0!');