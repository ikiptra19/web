// main.js — client-side behavior (local storage + export)
(function(){
  // set year in footers
  var yr = new Date().getFullYear();
  ['year','year2','year3','year4'].forEach(function(id){
    var el = document.getElementById(id); if(el) el.textContent = yr;
  });

  // helpers
  function saveToLocal(key, obj){
    var arr = JSON.parse(localStorage.getItem(key) || '[]');
    arr.push(obj);
    localStorage.setItem(key, JSON.stringify(arr));
  }
  function getFromLocal(key){
    return JSON.parse(localStorage.getItem(key) || '[]');
  }
  function downloadCSV(filename, rows){
    if(!rows || !rows.length) return alert('Tidak ada data untuk diekspor.');
    var keys = Object.keys(rows[0]);
    var csv = keys.join(',') + '\n' + rows.map(function(r){
      return keys.map(function(k){ 
        var v = r[k] === undefined || r[k] === null ? '' : String(r[k]).replace(/"/g, '""');
        return '"' + v + '"';
      }).join(',');
    }).join('\n');
    var blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    var link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  // Booking form
  var bookingForm = document.getElementById('bookingForm');
  if(bookingForm){
    bookingForm.addEventListener('submit', function(e){
      e.preventDefault();
      var data = new FormData(bookingForm);
      var obj = {
        created_at: new Date().toISOString(),
        name: data.get('name'),
        email: data.get('email'),
        phone: data.get('phone'),
        route: data.get('route'),
        date: data.get('date'),
        qty: data.get('qty')
      };
      // simpan ke local storage
      saveToLocal('translampung_bookings', obj);

      // tampilkan ringkasan ke user
      var out = document.getElementById('bookingResult');
      out.style.display = 'block';
      out.textContent = 'Pesanan diterima!\n\n' +
        'Nama: ' + obj.name + '\n' +
        'Rute: ' + obj.route + '\n' +
        'Tanggal: ' + obj.date + '\n' +
        'Jumlah: ' + obj.qty + '\n\n' +
        'Catatan: Ini demo. Untuk konfirmasi otomatis, integrasikan ke backend/email atau gunakan webhook.';
      bookingForm.reset();
    });

    // export bookings button
    var exportBtn = document.getElementById('exportBookings');
    if(exportBtn){
      exportBtn.addEventListener('click', function(){
        var rows = getFromLocal('translampung_bookings');
        downloadCSV('bookings_translampung.csv', rows);
      });
    }
  }

  // Contact form
  var contactForm = document.getElementById('contactForm');
  if(contactForm){
    contactForm.addEventListener('submit', function(e){
      e.preventDefault();
      var data = new FormData(contactForm);
      var obj = {
        created_at: new Date().toISOString(),
        name: data.get('name'),
        email: data.get('email'),
        message: data.get('message')
      };
      saveToLocal('translampung_messages', obj);

      var out = document.getElementById('contactResult');
      out.style.display = 'block';
      out.textContent = 'Terima kasih, ' + obj.name + '. Pesan Anda telah diterima. Kami akan menghubungi Anda segera.';

      contactForm.reset();
    });

    var exportMsgBtn = document.getElementById('exportMessages');
    if(exportMsgBtn){
      exportMsgBtn.addEventListener('click', function(){
        var rows = getFromLocal('translampung_messages');
        downloadCSV('messages_translampung.csv', rows);
      });
    }
  }

  // Allow admin to clear demo data (console only)
  window.__translampungAdmin = {
    listBookings: function(){ return getFromLocal('translampung_bookings'); },
    listMessages: function(){ return getFromLocal('translampung_messages'); },
    clearAll: function(){ localStorage.removeItem('translampung_bookings'); localStorage.removeItem('translampung_messages'); alert('Data demo dihapus (localStorage).'); }
  };

})();
