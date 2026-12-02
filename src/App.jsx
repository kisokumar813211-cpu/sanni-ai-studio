
import { useState, useEffect } from 'react'
import Auth from './Auth.jsx'
import { supabase } from './lib/supabase'

function App() {
    const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) {
        setSession(session);
        setAuthReady(true);
      }
    });

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        setAuthReady(true);
      });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);
  const [activeTool, setActiveTool] = useState('Text to Image')
  const [prompt, setPrompt] = useState('')
const [uploadedImage, setUploadedImage] = useState(null)
const [generatedImage, setGeneratedImage] = useState(null)
const [loading, setLoading] = useState(false)
const [generatedVideo, setGeneratedVideo] = useState(null)
const [editorVideo, setEditorVideo] = useState(null)
const [trimStart, setTrimStart] = useState(0)
const [trimEnd, setTrimEnd] = useState(5)
const [videoDuration, setVideoDuration] = useState(5)
const [isExporting, setIsExporting] = useState(false)
const [videoResolution, setVideoResolution] = useState('480P')
const [videoAspectRatio, setVideoAspectRatio] = useState('9:16')
const exportTrimmedVideo = async () => {
  if (!editorVideo) {
    alert('Please import a video first!');
    return;
  }

  if (trimEnd <= trimStart) {
    alert('End Time must be greater than Start Time!');
    return;
  }

  setIsExporting(true);

  try {
    const video = document.createElement('video');
    video.src = editorVideo;
    video.muted = true;

    await new Promise((resolve, reject) => {
      video.onloadedmetadata = resolve;
      video.onerror = reject;
    });

    video.currentTime = trimStart;

    await new Promise((resolve) => {
      video.onseeked = resolve;
    });

    const stream = video.captureStream();
    const recorder = new MediaRecorder(stream);
    const chunks = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'trimmed-video.webm';
      link.click();
      URL.revokeObjectURL(url);
      setIsExporting(false);
    };

    video.play();
    recorder.start();

    setTimeout(() => {
      video.pause();
      recorder.stop();
    }, (trimEnd - trimStart) * 1000);

  } catch (error) {
    console.error(error);
    alert('Video export failed. Please try another video.');
    setIsExporting(false);
  }
};
  const tools = [
    { name: 'Text to Image', icon: '🎨', desc: 'Create images from text' },
    { name: 'Text to Video', icon: '🎬', desc: 'Generate video from prompt' },
    { name: 'Image to Video', icon: '🖼️', desc: 'Animate your image' },
    { name: 'Image Editing', icon: '✨', desc: 'Edit images with AI' },
    { name: 'AI Voice', icon: '🎙️', desc: 'Create AI voice' },
    { name: 'Background Remover', icon: '✂️', desc: 'Remove image background' },
  { name: 'Video Editor', icon: '🎞️', desc: 'Edit videos with timeline and effects' },
]
const createFreeVideo = async () => {
  if (!uploadedImage) {
    throw new Error('Please upload an image first!');
  }

  const img = new Image();

  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error('Image could not be loaded.'));
    img.src = uploadedImage;
  });

  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 1280;

  const ctx = canvas.getContext('2d');

  const stream = canvas.captureStream(30);

  const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : 'video/webm';

  const recorder = new MediaRecorder(stream, { mimeType });
  const chunks = [];

  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };

  const videoUrl = await new Promise((resolve, reject) => {
    recorder.onerror = () => reject(new Error('Video recording failed.'));

    recorder.onstop = () => {
      stream.getTracks().forEach(track => track.stop());

      const blob = new Blob(chunks, { type: 'video/webm' });
      if (!blob.size) {
        reject(new Error('Video could not be created.'));
        return;
      }

      resolve(URL.createObjectURL(blob));
    };

    recorder.start();

    const startTime = performance.now();
    const duration = 5000;

    const drawFrame = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);

      const baseScale = Math.max(
        canvas.width / img.width,
        canvas.height / img.height
      );

      const zoom = 1 + progress * 0.15;
      const scale = baseScale * zoom;

      const width = img.width * scale;
      const height = img.height * scale;

      const x = (canvas.width - width) / 2;
      const y = (canvas.height - height) / 2;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, x, y, width, height);

      if (progress < 1) {
        requestAnimationFrame(drawFrame);
      } else {
        recorder.stop();
      }
    };

    requestAnimationFrame(drawFrame);
  });

  setGeneratedVideo(videoUrl);
};
  if (activeTool === 'Video Editor') {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#0b1020',
        color: 'white',
        padding: '30px',
        fontFamily: 'Arial'
      }}>
        <h1>🎞️ Sanni Video Editor</h1>

        <button
          onClick={() => setActiveTool('Text to Image')}
          style={{
            padding: '10px 18px',
            background: '#7c3aed',
            color: 'white',
            border: 0,
            borderRadius: '8px',
            cursor: 'pointer'
          }}
        >
          ← Back to AI Studio
        </button>

        <div style={{
          marginTop: '30px',
          padding: '25px',
          background: '#141c30',
          border: '1px solid #29344d',
          borderRadius: '15px'
        }}>
          <h2>Import Video</h2>

          <input
            type="file"
            accept="video/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setEditorVideo(URL.createObjectURL(file));
              }
            }}
          />

          {editorVideo && (
            <video
            src={editorVideo}  
              controls
              style={{
                display: 'block',
                width: '100%',
                maxWidth: '700px',
                marginTop: '20px',
                borderRadius: '12px'
              }}
            />
          )}
         <div style={{ marginTop: '20px' }}>
  <h3>✂️ Trim Video</h3>

  <label>Start Time: {trimStart.toFixed(1)} seconds</label>
  <input
    type="range"
    min="0"
    max="5"
    step="0.1"
    value={trimStart}
    onChange={(e) => setTrimStart(Number(e.target.value))}
    style={{ width: '100%' }}
  />

  <label>End Time: {trimEnd.toFixed(1)} seconds</label>
  <input
    type="range"
    min="0"
    max="5"
    step="0.1"
    value={trimEnd}
    onChange={(e) => setTrimEnd(Number(e.target.value))}
    style={{ width: '100%' }}
  />
</div> 
        </div>
      </div>
    );
  }
    if (!authReady) {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#0b1020',
        color: 'white',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        Loading...
      </div>
    );
  }

  if (!session) {
    return <Auth />;
  }
  return (
    <div className="studio">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #0b1020; font-family: Arial, sans-serif; color: #f5f5f7; }
        .studio { min-height: 100vh; display: flex; background: #0b1020; }
        .sidebar { width: 245px; min-height: 100vh; padding: 24px 16px; background: #101629; border-right: 1px solid #242d44; }
        .brand { font-size: 21px; font-weight: bold; margin: 5px 8px 35px; }
        .brand span { color: #8b5cf6; }
        .menu-label { color: #8993ac; font-size: 12px; margin: 25px 10px 12px; }
        .nav { width: 100%; padding: 12px; border: 0; border-radius: 10px; text-align: left; background: transparent; color: #c4cbe0; cursor: pointer; font-size: 14px; margin-bottom: 6px; }
        .nav:hover, .nav.active { background: #252c45; color: white; }
        .nav.active { border: 1px solid #6d50d9; }
        .main { flex: 1; padding: 30px 40px; min-width: 0; }
        .top { display: flex; align-items: center; justify-content: space-between; gap: 15px; }
        .top h2 { margin: 0; font-size: 24px; }
        .badge { background: #222a42; color: #c4b5fd; border: 1px solid #3a4261; padding: 10px 14px; border-radius: 20px; font-size: 13px; }
        .welcome { margin-top: 35px; padding: 35px; border: 1px solid #333451; border-radius: 20px; background: linear-gradient(120deg, #211a44, #121b32 65%, #17223a); }
        .welcome h1 { font-size: 32px; margin: 0 0 12px; }
        .welcome p { color: #bac3db; margin: 0; line-height: 1.6; }
        .section-title { font-size: 20px; margin: 30px 0 18px; }
        .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
        .tool { background: #141c30; border: 1px solid #29344d; padding: 20px; border-radius: 16px; cursor: pointer; transition: 0.2s; color: white; }
        .tool:hover { border-color: #8b5cf6; transform: translateY(-2px); }
        .tool.selected { border-color: #8b5cf6; background: #1c2140; }
        .tool-icon { font-size: 26px; }
        .tool h3 { font-size: 16px; margin: 14px 0 8px; }
        .tool p { color: #97a3bf; font-size: 13px; margin: 0; }
        .generator { background: #141c30; border: 1px solid #29344d; border-radius: 18px; padding: 24px; margin-top: 25px; }
        .generator h2 { margin: 0 0 20px; font-size: 20px; }
        .label { font-size: 14px; margin-bottom: 10px; display: block; color: #dce2f4; }
        textarea { width: 100%; background: #0c1325; border: 1px solid #33405b; border-radius: 12px; padding: 16px; color: white; font-size: 15px; resize: vertical; outline: none; min-height: 130px; }
        textarea:focus { border-color: #8b5cf6; }
        .generate { margin-top: 18px; background: #7c3aed; color: white; border: 0; padding: 14px 22px; border-radius: 12px; font-weight: bold; cursor: pointer; }
        .generate:hover { background: #6d28d9; }
        .note { margin-top: 15px; color: #8e9ab5; font-size: 13px; line-height: 1.5; }
        @media (max-width: 1000px) { .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } .main { padding: 24px; } }
        @media (max-width: 700px) { .sidebar { width: 100%; min-height: auto; } .studio { flex-direction: column; } .main { padding: 18px; } .grid { grid-template-columns: 1fr; } .welcome { padding: 24px; } .welcome h1 { font-size: 25px; } }
      `}</style>

      <aside className="sidebar">
        <div className="brand">✦ Sanni <span>AI Studio</span></div>
        <div className="menu-label">WORKSPACE</div>
        <button className="nav active">✦ &nbsp; AI Studio</button>
        <button className="nav">▦ &nbsp; My Creations</button>
        <button className="nav">◷ &nbsp; History</button>
        <div className="menu-label">TOOLS</div>
        {tools.map((tool) => (
          <button
            key={tool.name}
            className={`nav ${activeTool === tool.name ? 'active' : ''}`}
            onClick={() => setActiveTool(tool.name)}
          >
            {tool.icon} &nbsp; {tool.name}
          </button>
        ))}
        <div className="menu-label">ACCOUNT</div>
        <button className="nav">⚙ &nbsp; Settings</button>
      </aside>

      <main className="main">
      
<div className="top">
  <h2>AI Studio</h2>
  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
    <div className="badge">✦ Creative Workspace</div>
    <button
      onClick={async () => {
        await supabase.auth.signOut();
      }}
      style={{
        padding: '10px 16px',
        background: '#dc2626',
        color: 'white',
        border: 0,
        borderRadius: '8px',
        cursor: 'pointer'
      }}
    >
      Logout
    </button>
  </div>
</div>
  

        <section className="welcome">
          <h1>Welcome to Sanni AI Studio ✨</h1>
          <p>Create images, videos and AI content in one place.<br />
          Your creative journey starts here.</p>
        </section>

        <h2 className="section-title">Explore AI Tools</h2>
        <div className="grid">
          {tools.map((tool) => (
            <div
              key={tool.name}
              className={`tool ${activeTool === tool.name ? 'selected' : ''}`}
              onClick={() => setActiveTool(tool.name)}
            >
              <div className="tool-icon">{tool.icon}</div>
              <h3>{tool.name}</h3>
              <p>{tool.desc}</p>
            </div>
          ))}
        </div>
{['Image to Video', 'Image Editing', 'Background Remover'].includes(activeTool) && (
  <div style={{ marginBottom: '20px' }}>
    <label className="label">Upload your image</label>
    <input
      type="file"
      accept="image/*"
      onChange={(e) => {
        const file = e.target.files?.[0]
        if (file) setUploadedImage(URL.createObjectURL(file))
      }}
    />
    {uploadedImage && (
      <img
        src={uploadedImage}
        alt="Uploaded preview"
        style={{ width: '200px', marginTop: '15px', borderRadius: '12px' }}
      />
    )}
  </div>
)}
        <section className="generator">
          <h2>{activeTool}</h2>
          <label className="label">Describe what you want to create</label>
          <textarea
            placeholder="Write your creative prompt here..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          
{activeTool === 'Text to Video' && (
  <div style={{ marginTop: '20px', display: 'grid', gap: '15px' }}>

    <div>
      <label>Video Duration</label>
      <select
        value={videoDuration}
        onChange={(e) => setVideoDuration(Number(e.target.value))}
      >
        <option value={5}>5 Seconds</option>
        <option value={10}>10 Seconds</option>
      </select>
    </div>

    <div>
      <label>Video Resolution</label>
      <select
        value={videoResolution}
        onChange={(e) => setVideoResolution(e.target.value)}
      >
        <option value="480P">480P</option>
        <option value="768P">768P</option>
        <option value="1080P">1080P</option>
      </select>
    </div>

    <div>
      <label>Aspect Ratio</label>
      <select
        value={videoAspectRatio}
        onChange={(e) => setVideoAspectRatio(e.target.value)}
      >
        <option value="9:16">9:16 (YouTube Shorts)</option>
        <option value="16:9">16:9 (YouTube Landscape)</option>
        <option value="1:1">1:1 (Square)</option>
        <option value="4:3">4:3</option>
        <option value="3:4">3:4</option>
        <option value="21:9">21:9</option>
      </select>
    </div>

  </div>
)}


<button
  className="generate"
  disabled={loading}
  onClick={async () => {
    if (activeTool !== 'Image to Video' && !prompt.trim()) {
  alert('Please enter a prompt first!');
  return;
}

    if (
      ['Image to Video', 'Image Editing', 'Background Remover'].includes(activeTool) &&
      !uploadedImage
    ) {
      alert('Please upload an image first!');
      return;
    }

    setLoading(true);
    setGeneratedImage(null);
    setGeneratedVideo(null);

    try {
    // FREE IMAGE TO VIDEO
if (activeTool === 'Image to Video') {
  await createFreeVideo();
}

// TEXT TO VIDEO
else if (activeTool === 'Text to Video') {  
        const submitRes = await fetch(
          'https://dry-recipe-61bd.kisokumar813211.workers.dev/',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              prompt,
              tool: activeTool,
              action: 'video-submit',
              duration: videoDuration,
resolution: videoResolution,
aspect_ratio: videoAspectRatio
            })
          }
        );

        const submitData = await submitRes.json();

        if (!submitRes.ok) {
          throw new Error(JSON.stringify(submitData));
        }

        if (!submitData.requestId) {
          throw new Error('Video request ID was not received.');
        }

        let videoUrl = null;

        // Check video status every 3 seconds
        for (let i = 0; i < 60; i++) {
          await new Promise(resolve => setTimeout(resolve, 3000));

          const statusRes = await fetch(
            'https://dry-recipe-61bd.kisokumar813211.workers.dev/',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                prompt,
                tool: activeTool,
                action: 'video-status',
                requestId: submitData.requestId
              })
            }
          );

          const statusData = await statusRes.json();

          if (!statusRes.ok) {
            throw new Error(JSON.stringify(statusData));
          }

          if (statusData.status === 'FAILED') {
            throw new Error('Video generation failed.');
          }

          if (statusData.status === 'COMPLETED') {
            videoUrl = statusData.videoUrl;
            break;
          }
        }

        if (!videoUrl) {
          throw new Error('Video is taking longer. Please try again.');
        }

        setGeneratedVideo(videoUrl);
      }

      // ORIGINAL IMAGE GENERATION
      else {
        const res = await fetch(
          'https://dry-recipe-61bd.kisokumar813211.workers.dev/',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ prompt, tool: activeTool })
          }
        );

        if (!res.ok) {
          const error = await res.json();
          throw new Error(
            error.details || error.error || 'Image generation failed'
          );
        }

        const blob = await res.blob();
        const imageUrl = URL.createObjectURL(blob);
        setGeneratedImage(imageUrl);
      }

    } catch (error) {
      alert(error.message || 'Generation failed!');
    } finally {
      setLoading(false);
    }
  }}
>
  {loading ? 'Generating...' : '✦ Generate'}
</button>



{generatedVideo && (
  <div style={{ marginTop: '25px' }}>
    <h3>Your Generated Video</h3>
    <video
      src={generatedVideo}
      controls
      style={{
        width: '100%',
        maxWidth: '500px',
        borderRadius: '15px'
      }}
    />
    <br />
    <a href={generatedVideo} download="Sanni-AI-Video.mp4">
      Download Video
    </a>
  </div>
)}

          {generatedImage && (
            <div style={{ marginTop: '25px' }}>
              <h3>Your Generated Image</h3>
              <img
                src={generatedImage}
                alt="Generated Image"
                style={{
                  width: '100%',
                  maxWidth: '500px',
                  borderRadius: '15px'
                }}
              />
              <br />
              <a
                href={generatedImage}
                download="Sanni-AI-Image.png"
              >
                Download Image
              </a>
            </div>
          )}

          <div className="note">
            This is the first dashboard prototype. Real AI generation will be connected in the next steps.
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
