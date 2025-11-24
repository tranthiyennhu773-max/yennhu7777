
/*
  script.js - chứa logic cho:
  - renderProducts + search (baitap01)
  - form register + validation + localStorage (baitap02)
  - countdown timer (baitap03)
*/

window.app = (function(){
  // Utility: safe text assignment (prevents injection)
  function setText(el, text){
    el.textContent = text;
  }

  // ---------- Bài tập 1 ----------
  function renderProducts(list){
    const container = document.getElementById('products');
    if(!container) return;
    container.innerHTML = '';
    list.forEach(p => {
      const card = document.createElement('div');
      card.className = 'card';
      const title = document.createElement('h4');
      setText(title, p.name);
      const desc = document.createElement('p');
      setText(desc, p.desc);
      const price = document.createElement('p');
      setText(price, (p.price).toLocaleString('vi-VN') + ' ₫');
      card.appendChild(title);
      card.appendChild(desc);
      card.appendChild(price);
      container.appendChild(card);
    });
  }

  // safe search: escape regex special chars
  function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function searchProducts(query){
    const info = document.getElementById('searchResult');
    const productsEl = document.getElementById('products');
    if(!productsEl || !info) return;
    // sampleProducts defined on baitap01 init; but if not, fallback:
    const sampleProducts = [
      {id:1, name:"Laptop ASUS ROG Strix", price:24990000, desc:"Gaming laptop 16GB RAM"},
      {id:2, name:"Chuột Logitech G502", price:1290000, desc:"Chuột gaming chính xác"},
      {id:3, name:"Bàn phím cơ Keychron K2", price:2790000, desc:"Hot-swap, wireless"},
      {id:4, name:"Màn hình Samsung 27\" 144Hz", price:4990000, desc:"Độ phân giải FHD"},
      {id:5, name:"Tai nghe SteelSeries Arctis 7", price:2990000, desc:"Wireless, mic tốt"}
    ];
    const q = (query || '').trim();
    if(q === ''){
      renderProducts(sampleProducts);
      setText(info, '');
      return;
    }
    // avoid injection by not using innerHTML and escaping regex
    const safe = escapeRegExp(q);
    const re = new RegExp(safe, 'i');
    const results = sampleProducts.filter(p => re.test(p.name));
    if(results.length === 0){
      setText(info, 'Không có sản phẩm phù hợp: "' + q + '"');
      productsEl.innerHTML = '';
    } else {
      setText(info, 'Tìm thấy ' + results.length + ' sản phẩm');
      renderProducts(results);
    }
  }

  // ---------- Bài tập 2 ----------
  function isValidEmail(email){
    // simple RFC-ish check
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
  function isStrongPassword(pw){
    // >=8 chars, has upper, lower, digit
    return /[A-Z]/.test(pw) && /[a-z]/.test(pw) && /[0-9]/.test(pw) && pw.length >= 8;
  }

  function handleRegister({fullname, email, password, agree}){
    const msg = document.getElementById('formMessage');
    if(!fullname || fullname.length < 2){
      msg.textContent = 'Tên phải ít nhất 2 ký tự';
      return;
    }
    if(!isValidEmail(email)){
      msg.textContent = 'Email không hợp lệ';
      return;
    }
    if(!isStrongPassword(password)){
      msg.textContent = 'Mật khẩu phải >=8 ký tự, có chữ hoa, chữ thường và số';
      return;
    }
    if(!agree){
      msg.textContent = 'Bạn phải đồng ý điều khoản';
      return;
    }
    // Prepare object; do NOT store raw password in production.
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    // Basic hashing for demo (not secure for real use). In production, hash on server with bcrypt.
    const hashed = btoa(password); // demo only
    users.push({fullname, email, password: hashed, created: new Date().toISOString()});
    localStorage.setItem('users', JSON.stringify(users));
    msg.textContent = 'Đăng ký thành công!';
    // clear form (safe)
    document.getElementById('registerForm').reset();
  }

  // ---------- Bài tập 3 ----------
  let timer = {intervalId: null, remaining: 0, running:false};
  function formatMMSS(sec){
    const m = Math.floor(sec/60).toString().padStart(2,'0');
    const s = (sec%60).toString().padStart(2,'0');
    return m + ':' + s;
  }
  function initTimer(seconds){
    const display = document.getElementById('countdown');
    const modal = document.getElementById('modal');
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const resetBtn = document.getElementById('resetBtn');
    const closeModal = document.getElementById('closeModal');

    timer.remaining = seconds;
    if(display) display.textContent = formatMMSS(timer.remaining);

    function tick(){
      if(!timer.running) return;
      timer.remaining -= 1;
      if(timer.remaining <= 0){
        // stop
        clearInterval(timer.intervalId);
        timer.intervalId = null;
        timer.running = false;
        if(display) display.textContent = '00:00';
        if(modal){ modal.classList.remove('hidden'); }
        return;
      }
      if(display){
        display.textContent = formatMMSS(timer.remaining);
        // when <60s, add pulse animation
        if(timer.remaining < 60) display.classList.add('pulse');
      }
    }

    startBtn.addEventListener('click', () => {
      if(timer.running) return;
      timer.running = true;
      // ensure only one interval
      if(!timer.intervalId){
        timer.intervalId = setInterval(tick, 1000);
      }
    });
    pauseBtn.addEventListener('click', () => {
      timer.running = false;
    });
    resetBtn.addEventListener('click', () => {
      timer.running = false;
      timer.remaining = seconds;
      if(display) {
        display.textContent = formatMMSS(timer.remaining);
        display.classList.remove('pulse');
      }
      if(timer.intervalId){
        clearInterval(timer.intervalId);
        timer.intervalId = null;
      }
    });
    closeModal.addEventListener('click', () => {
      if(modal) modal.classList.add('hidden');
    });

    // Clean up before unload to avoid memory leaks
    window.addEventListener('beforeunload', () => {
      if(timer.intervalId) clearInterval(timer.intervalId);
    });
  }

  return {
    renderProducts,
    searchProducts,
    handleRegister,
    initTimer
  };
})();
