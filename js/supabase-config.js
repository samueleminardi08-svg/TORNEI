// TORNEI Multi-Sport — Supabase Client Configuration & Image Compression Helper
(function(global) {
  var SUPABASE_URL = 'https://bnbyqyaiggqivyugfqpr.supabase.co';
  var SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_UxpTpQLkEMkAc1oUXn63sA__rI66Av_';

  // Capture auth/recovery URL params synchronously BEFORE supabase.createClient strips them
  function readInitialAuthParams() {
    var out = {
      isRecovery: false,
      type: null,
      tokenHash: null,
      code: null,
      hasAccessToken: false,
      error: null,
      errorCode: null,
      errorDescription: null
    };
    if (typeof window === 'undefined' || !window.location) return out;
    try {
      var search = new URLSearchParams(window.location.search || '');
      var rawHash = String(window.location.hash || '').replace(/^#/, '');
      var hash = new URLSearchParams(rawHash);
      var pick = function(k) { return hash.get(k) || search.get(k) || null; };
      out.type = pick('type');
      out.tokenHash = pick('token_hash');
      out.code = pick('code');
      out.hasAccessToken = !!hash.get('access_token');
      out.error = pick('error');
      out.errorCode = pick('error_code');
      out.errorDescription = pick('error_description');
      out.isRecovery = out.type === 'recovery' || search.get('recovery') === '1' || hash.get('recovery') === '1';
    } catch (e) {}
    return out;
  }

  var initialAuthParams = readInitialAuthParams();

  var client = null;
  if (global.supabase && typeof global.supabase.createClient === 'function') {
    client = global.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'tornei_supabase_auth'
      },
      realtime: {
        params: {
          eventsPerSecond: 10
        }
      }
    });
  }

  /**
   * Center-crops an image File to a square (default 256x256) and encodes as WebP/JPEG
   * so profile & TEAM avatars stay crisp and lightweight (< 40 KB) on mobile networks.
   */
  function compressAvatarFile(file, size) {
    size = size || 256;
    return new Promise(function(resolve, reject) {
      if (!file || !file.type || file.type.indexOf('image/') !== 0) {
        reject(new Error('Seleziona un file immagine valido (JPG, PNG o WebP).'));
        return;
      }
      var reader = new FileReader();
      reader.onerror = function() { reject(new Error('Impossibile leggere il file immagine.')); };
      reader.onload = function(evt) {
        var img = new Image();
        img.onerror = function() { reject(new Error('Formato immagine non supportato.')); };
        img.onload = function() {
          try {
            var canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            var ctx = canvas.getContext('2d');
            var minSide = Math.min(img.width, img.height);
            var sx = (img.width - minSide) / 2;
            var sy = (img.height - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

            var finish = function(blob, mime, ext) {
              if (!blob) {
                reject(new Error('Errore nella compressione immagine.'));
                return;
              }
              resolve({ blob: blob, mime: mime, ext: ext });
            };

            if (canvas.toBlob) {
              canvas.toBlob(function(webpBlob) {
                if (webpBlob && webpBlob.type === 'image/webp' && webpBlob.size > 0) {
                  finish(webpBlob, 'image/webp', 'webp');
                } else {
                  canvas.toBlob(function(jpgBlob) {
                    finish(jpgBlob, 'image/jpeg', 'jpg');
                  }, 'image/jpeg', 0.82);
                }
              }, 'image/webp', 0.82);
            } else {
              reject(new Error('Canvas toBlob non disponibile.'));
            }
          } catch (err) {
            reject(err);
          }
        };
        img.src = evt.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  /**
   * Compresses and uploads an avatar to the public Supabase Storage bucket `avatars`
   * under `users/<uid>/avatar.<ext>` or `teams/<team_id>/avatar.<ext>`.
   */
  function uploadCompressedAvatar(folderPrefix, file) {
    if (!client) return Promise.reject(new Error('Client Supabase non inizializzato.'));
    return compressAvatarFile(file, 256).then(function(res) {
      var objectPath = folderPrefix + '/avatar.' + res.ext;
      return client.storage
        .from('avatars')
        .upload(objectPath, res.blob, {
          contentType: res.mime,
          cacheControl: '3600',
          upsert: true
        })
        .then(function(up) {
          if (up.error) throw up.error;
          var pub = client.storage.from('avatars').getPublicUrl(objectPath);
          var baseUrl = pub && pub.data ? pub.data.publicUrl : '';
          // Append cache-buster so updated avatar refreshes immediately on all TEAM devices
          return baseUrl ? (baseUrl + '?v=' + Date.now()) : '';
        });
    });
  }

  global.TorneiCloud = {
    url: SUPABASE_URL,
    key: SUPABASE_PUBLISHABLE_KEY,
    client: client,
    initialAuthParams: initialAuthParams,
    compressAvatarFile: compressAvatarFile,
    uploadCompressedAvatar: uploadCompressedAvatar
  };
})(typeof window !== 'undefined' ? window : globalThis);
