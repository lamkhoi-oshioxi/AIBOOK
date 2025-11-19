// AI controller: proxy to OpenRouter API
const axios = require('axios');

const OPENROUTER_KEY = process.env.OPENROUTER_API_KEY;
if (!OPENROUTER_KEY) {
  console.warn('⚠️  OPENROUTER_API_KEY not set in env - AI features will not work');
}

async function callOpenRouter(prompt, max_tokens = 300) {
  if (!OPENROUTER_KEY) {
    throw new Error('OPENROUTER_API_KEY not configured');
  }

  // Uses OpenRouter chat completions endpoint. Adjust model as needed.
  const url = 'https://openrouter.ai/api/v1/chat/completions';
  const body = {
    model: 'openai/gpt-4o-mini',
    messages: [
      { role: 'user', content: prompt }
    ],
    max_tokens
  };

  try {
    const resp = await axios.post(url, body, {
      headers: { 
        Authorization: `Bearer ${OPENROUTER_KEY}`,
        'Content-Type': 'application/json'
      }
    });
    
    // Return first choice text safely
    if (resp.data && resp.data.choices && resp.data.choices.length) {
      const choice = resp.data.choices[0];
      return choice.message ? choice.message.content : (choice.text || '');
    }
    return '';
  } catch (error) {
    console.error('OpenRouter API Error:', error.response?.data || error.message);
    throw error;
  }
}

exports.suggestPlot = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'text required' });
    
    const prompt = `Dựa trên nội dung sau, hãy gợi ý cốt truyện tiếp theo (tiếng Việt, khoảng 3-5 câu súc tích):\n\n${text}`;
    const result = await callOpenRouter(prompt, 500);
    return res.json({ result });
  } catch (err) {
    console.error('suggestPlot error:', err?.response?.data || err.message || err);
    return res.status(500).json({ 
      message: 'AI service error', 
      detail: err.message || 'Unknown error'
    });
  }
};

exports.suggestCharacters = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'text required' });
    
    const prompt = `Dựa trên ngữ cảnh sau, hãy gợi ý 2-3 nhân vật phù hợp với tính cách, ngoại hình, vai trò (tiếng Việt):\n\n${text}`;
    const result = await callOpenRouter(prompt, 400);
    return res.json({ result });
  } catch (err) {
    console.error('suggestCharacters error:', err?.response?.data || err.message || err);
    return res.status(500).json({ 
      message: 'AI service error',
      detail: err.message || 'Unknown error'
    });
  }
};

exports.suggestLocations = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'text required' });
    
    const prompt = `Dựa trên câu chuyện sau, hãy gợi ý 2-3 địa danh, bối cảnh phù hợp với mô tả chi tiết (tiếng Việt):\n\n${text}`;
    const result = await callOpenRouter(prompt, 400);
    return res.json({ result });
  } catch (err) {
    console.error('suggestLocations error:', err?.response?.data || err.message || err);
    return res.status(500).json({ 
      message: 'AI service error',
      detail: err.message || 'Unknown error'
    });
  }
};

exports.expandText = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'text required' });
    
    const prompt = `Hãy viết tiếp nội dung sau với 2-3 đoạn văn chi tiết hơn, mở rộng cốt truyện (tiếng Việt):\n\n${text}`;
    const result = await callOpenRouter(prompt, 600);
    return res.json({ result });
  } catch (err) {
    console.error('expandText error:', err?.response?.data || err.message || err);
    return res.status(500).json({ 
      message: 'AI service error',
      detail: err.message || 'Unknown error'
    });
  }
};

exports.summarizeText = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'text required' });
    
    const prompt = `Hãy tóm tắt ngắn gọn nội dung sau thành 3-5 câu chính (tiếng Việt):\n\n${text}`;
    const result = await callOpenRouter(prompt, 300);
    return res.json({ result });
  } catch (err) {
    console.error('summarizeText error:', err?.response?.data || err.message || err);
    return res.status(500).json({ 
      message: 'AI service error',
      detail: err.message || 'Unknown error'
    });
  }
};
