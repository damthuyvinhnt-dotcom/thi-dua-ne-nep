# -*- coding: utf-8 -*-
"""CẮT TRANG SỔ ĐẦU BÀI THEO KHUÔN IN SẴN (1.104.0).

Sổ đầu bài các lớp cùng một mẫu in → ướm ảnh chụp vào "khuôn" trang trắng (thư mục khuon/, ghép trung vị từ nhiều trang nên không còn chữ viết tay, tên người)
rồi cắt đúng ô. Không phụ thuộc chiều chụp (ngang, dọc, ngược), không cần đọc chữ "Thứ …", chịu được bóng đổ, nghiêng, trang cong.
  A = trang Thứ Hai–Tư · B = trang Thứ Năm–Bảy · C = cột 9–11 của trang có ô "Tổng hợp chung".
Các bước: khớp điểm đặc trưng SIFT → phép chiếu phối cảnh → dò lệch từng mảnh nhỏ → nắn cong bậc hai → cắt.
"""
import os

import cv2
import numpy as np

THU_MUC = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'khuon')
Y0, CAO_NGAY = 148, 320            # khuôn A, B: đỉnh ngày đầu, bề cao một ngày (8 dòng tiết)
X_TRAI, X_PHAI = 188, 1540         # từ cột Sáng/Chiều tới hết cột 6
NHAN = [(110, 262 + i * 321, 186, 299 + i * 321) for i in range(3)]  # chữ in Hai/Ba/Tư (khuôn A), Năm/Sáu/Bảy (khuôn B)
O_TONG_HOP = (40, 0, 1112, 850)    # khuôn C: cột Xếp loại, Ký tên, Tổng hợp chung tới "(Ký, ghi rõ họ tên)"
DAI = 1800
DAI_DO = 850                       # cỡ ảnh khi dò đặc trưng: nhỏ để bộ nhớ vừa máy chủ web 512 MB (cắt vẫn từ ảnh cỡ DAI)
_kho = {}


def san_nen(im):
    """Ảnh xám đã san đều bóng đổ (giấy trắng, chữ tối)."""
    x = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY) if im.ndim == 3 else im
    nen = cv2.blur(cv2.dilate(x, np.ones((15, 15), np.uint8)), (31, 31))
    return np.clip(x.astype(np.float32) * 255 / np.maximum(nen, 1), 0, 255).astype(np.uint8)


def dac_trung(g, n, dai=DAI_DO):
    """→ (toạ độ theo ảnh g, mô tả) hoặc None."""
    k = min(1.0, dai / max(g.shape))
    d, m = cv2.SIFT_create(n, contrastThreshold=0.02).detectAndCompute(cv2.resize(g, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) if k < 1 else g, None)
    if m is None or len(d) < 30:
        return None
    return np.float32([p.pt for p in d]) / k, m


def dat_khuon(ten, g, dt):
    """Nạp một khuôn: ảnh, đặc trưng, danh sách mảnh có nét in để dò lệch."""
    m = cv2.GaussianBlur(g, (3, 3), 0)
    manh = []
    for y in range(10, g.shape[0] - 60, 40):
        for x in range(20, g.shape[1] - 110, 60):
            o = m[y:y + 50, x:x + 90]
            if o.std() > 11:
                manh.append((x, y))
    _kho[ten] = {'g': m, 'dt': dt, 'manh': manh}
    return _kho[ten]


def khuon(ten):
    if ten not in _kho:
        g = cv2.imread(os.path.join(THU_MUC, ten + '.png'), 0)
        if g is None:
            raise ValueError('Thiếu khuôn trang sổ ' + ten)
        with np.load(os.path.join(THU_MUC, ten + '.npz')) as z:  # tính sẵn bằng: python khuon_so.py --dung-khuon
            dat_khuon(ten, g, (z['diem'].astype(np.float32), z['mo_ta'].astype(np.float32)))
    return _kho[ten]


def _bac2(p):
    x, y = p[:, 0] / 1000.0, p[:, 1] / 1000.0
    return np.stack([np.ones_like(x), x, y, x * x, x * y, y * y], 1)


def _hop_ly(H, w, h, kw, kh):
    """Phép chiếu ảnh → khuôn có hợp lý không: không lật gương, tỉ lệ phóng vừa phải."""
    if H is None or abs(np.linalg.det(H)) < 1e-12:
        return False
    try:
        Hn = np.linalg.inv(H)
    except np.linalg.LinAlgError:
        return False
    q = np.float32([[[kw * .15, kh * .1], [kw * .75, kh * .1], [kw * .75, kh * .75], [kw * .15, kh * .75]]])
    mau_so = np.concatenate([q[0], np.ones((4, 1), np.float32)], 1) @ Hn[2]
    if not (np.all(mau_so > 0) or np.all(mau_so < 0)):
        return False
    p = cv2.perspectiveTransform(q, Hn)[0]
    dt = 0.5 * np.sum(p[:, 0] * np.roll(p[:, 1], -1) - np.roll(p[:, 0], -1) * p[:, 1])  # diện tích có dấu
    tl = dt / (kw * .6 * kh * .65)
    if not 0.04 < tl < 9:
        return False
    canh = [np.hypot(*(p[(i + 1) % 4] - p[i])) for i in range(4)]
    return max(canh[0], canh[2]) < 2.2 * min(canh[0], canh[2]) and max(canh[1], canh[3]) < 2.2 * min(canh[1], canh[3])


def _do_lech(k, H, g, r):
    """Nắn ảnh theo H rồi dò độ lệch còn lại của từng mảnh → (tâm mảnh, độ lệch, điểm khớp)."""
    kg = k['g']
    kh, kw = kg.shape
    v = cv2.GaussianBlur(cv2.warpPerspective(g, H, (kw, kh), flags=cv2.INTER_LINEAR, borderValue=255), (3, 3), 0)
    ph = cv2.warpPerspective(np.full(g.shape, 255, np.uint8), H, (kw, kh), flags=cv2.INTER_NEAREST)
    ra = []
    for x, y in k['manh']:
        x0, y0, x1, y1 = max(0, x - r), max(0, y - r), min(kw, x + 90 + r), min(kh, y + 50 + r)
        if ph[y, x] == 0 or ph[y + 49, x] == 0 or ph[y, x + 89] == 0 or ph[y + 49, x + 89] == 0:
            continue
        kq = cv2.matchTemplate(v[y0:y1, x0:x1], kg[y:y + 50, x:x + 90], cv2.TM_CCOEFF_NORMED)
        _, d, _, vt = cv2.minMaxLoc(kq)
        ra.append((x + 45, y + 25, vt[0] + x0 - x, vt[1] + y0 - y, d))
    return np.float32(ra).reshape(-1, 5)


def uom(ten, g, dt):
    """Ướm ảnh xám g (đã san nền) vào khuôn → {'H', 'he_so' (nắn cong), 'diem' (0–1), 'so' (số mảnh khớp)} hoặc None."""
    k = khuon(ten)
    kh, kw = k['g'].shape
    m = cv2.FlannBasedMatcher(dict(algorithm=1, trees=4), dict(checks=64)).knnMatch(dt[1], k['dt'][1], k=2)
    m = [x[0] for x in m if len(x) == 2 and x[0].distance < 0.8 * x[1].distance]
    if len(m) < 12:
        return None
    p = dt[0][[x.queryIdx for x in m]]; q = k['dt'][0][[x.trainIdx for x in m]]
    tot = None
    con = np.ones(len(m), bool)
    for _ in range(5):  # khớp nhầm lặp lại (các dòng kẻ giống nhau) có thể thắng → thử vài cụm, lấy cụm khớp khuôn nhất
        if con.sum() < 10:
            break
        H, i = cv2.findHomography(p[con], q[con], cv2.USAC_MAGSAC, 7, maxIters=4000, confidence=0.999)
        if H is None:
            break
        i = i.ravel().astype(bool)
        if i.sum() < 9:
            break
        if _hop_ly(H, g.shape[1], g.shape[0], kw, kh):
            a = _do_lech(k, H, g, 14)
            d = float((a[:, 4] > 0.5).sum()) if len(a) else 0
            if tot is None or d > tot[0]:
                tot = (d, H)
            if len(a) and d > 0.45 * len(a) and d > 40:
                break
        con[np.flatnonzero(con)[i]] = False
    if tot is None:
        return None
    H = tot[1]
    C = np.zeros((6, 2), np.float32)
    # hai lượt chỉnh H theo mảnh, rồi nắn cong
    for r in (30, 22, 14):
        a = _do_lech(k, H, g, r)
        tin = a[a[:, 4] > 0.5]
        if len(tin) < 12:
            return None
        t, dl = tin[:, :2], tin[:, 2:4]
        ok = np.ones(len(tin), bool)
        for ng in (12, 7, 5):
            if ok.sum() < 10:
                return None
            C, *_ = np.linalg.lstsq(_bac2(t[ok]), dl[ok], rcond=None)
            ok = np.abs(_bac2(t) @ C - dl).max(1) < ng
        if r == 14:
            break
        thuc = cv2.perspectiveTransform((t[ok] + dl[ok])[None], np.linalg.inv(H))[0]
        H2, _ = cv2.findHomography(thuc, t[ok], cv2.RANSAC, 10)
        if H2 is not None and _hop_ly(H2, g.shape[1], g.shape[0], kw, kh):
            H = H2
    return {'H': H, 'he_so': C, 'so': int(ok.sum()), 'diem': float(ok.sum()) / max(1, len(a)), 'khung': (t[ok].min(0), t[ok].max(0))}


def cat(im, u, x0, y0, x1, y1, tl, du=False):
    """Cắt vùng khuôn (x0,y0)–(x1,y1), phóng tl lần, nắn phẳng cả trang cong. Phần nằm ngoài ảnh chụp bị xén đi."""
    w, h = int((x1 - x0) * tl), int((y1 - y0) * tl)
    X, Y = np.meshgrid(x0 + np.arange(w) / tl, y0 + np.arange(h) / tl)
    t = np.stack([X.ravel(), Y.ravel()], 1).astype(np.float32)
    lo, hi = u['khung'] if 'khung' in u else (np.float32([-1e9, -1e9]), np.float32([1e9, 1e9]))
    lech = (_bac2(np.clip(t, lo - 60, hi + 60)) @ u['he_so']).astype(np.float32)  # ngoài vùng có mốc: giữ độ lệch ở rìa, không ngoại suy
    s = cv2.perspectiveTransform((t + lech)[None], np.linalg.inv(u['H']))[0].astype(np.float32).reshape(h, w, 2)
    H_, W_ = im.shape[:2]
    trong = (s[:, :, 0] >= 0) & (s[:, :, 0] < W_ - 1) & (s[:, :, 1] >= 0) & (s[:, :, 1] < H_ - 1)
    if du and trong.mean() < 0.995:  # cần thấy trọn vùng (đọc nhãn thứ)
        return None
    c = np.flatnonzero(trong.mean(0) > 0.25); d = np.flatnonzero(trong.mean(1) > 0.25)
    if len(c) < 0.3 * w or len(d) < 0.3 * h:
        return None
    ra = cv2.remap(im, s[:, :, 0], s[:, :, 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_CONSTANT, borderValue=(255, 255, 255))
    return ra[d[0]:d[-1] + 1, c[0]:c[-1] + 1]


def _ti_le(u, x, y):
    """Một điểm khuôn ứng với bao nhiêu điểm ảnh gốc quanh (x, y)."""
    p = cv2.perspectiveTransform(np.float32([[[x, y], [x + 100, y], [x, y + 100]]]), np.linalg.inv(u['H']))[0]
    return float((np.hypot(*(p[1] - p[0])) + np.hypot(*(p[2] - p[0]))) / 200)


def _goc(u, x, y):
    """Phải xoay ảnh gốc bao nhiêu độ (theo chiều kim đồng hồ: 0, 90, 180, 270) để đọc xuôi."""
    p = cv2.perspectiveTransform(np.float32([[[x, y], [x + 100, y]]]), np.linalg.inv(u['H']))[0]
    a = np.degrees(np.arctan2(p[1][1] - p[0][1], p[1][0] - p[0][0]))
    return int(round(-a / 90.0) * 90) % 360


def _nhan_thu(im_g, u):
    """So chữ in "Thứ …" với khuôn A và B → 'A' hay 'B' và độ chênh."""
    d = {}
    for ten in 'AB':
        k = khuon(ten); s = []
        for x0, y0, x1, y1 in NHAN:
            c = cat(im_g, u, x0 - 14, y0 - 14, x1 + 10, y1 + 14, 1.0, du=True)
            if c is None or c.shape[0] < y1 - y0 or c.shape[1] < x1 - x0:
                continue
            s.append(float(cv2.matchTemplate(c, k['g'][y0:y1, x0:x1], cv2.TM_CCOEFF_NORMED).max()))
        d[ten] = np.mean(s) if s else 0.0
    return d


def doc_trang(im):
    """→ {'loai': 'so'|'tong_hop'|'', 'trang': 'A'|'B'|'C'|'', 'u', 'xoay', 'tin'}; '' = không khớp khuôn nào."""
    k = min(1.0, DAI / max(im.shape[:2]))
    nho = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) if k < 1 else im
    g = san_nen(nho)
    dt = dac_trung(g, 4000)
    if dt is None:
        return {'loai': '', 'trang': '', 'u': None, 'xoay': 0}
    ung = {t: uom(t, g, dt) for t in ('A', 'C')}
    if not ung['A'] or ung['A']['so'] < 90:
        b = uom('B', g, dt)
        if b and (not ung['A'] or b['so'] > ung['A']['so']):
            ung['A'] = b
    a, c = ung['A'], ung['C']
    kq = {'nho': nho, 'g': g, 'k': k, 'diem': {t: (v['so'], round(v['diem'], 2)) if v else None for t, v in ung.items()}}
    du = lambda v, n: v is not None and v['so'] >= n and v['diem'] >= 0.48
    if du(a, 22) and not (du(c, 22) and c['so'] * 1.0 / len(khuon('C')['manh']) > 1.3 * a['so'] / len(khuon('A')['manh'])):
        d = _nhan_thu(g, a)
        kq.update(loai='so', trang='A' if d['A'] >= d['B'] else 'B', chac=abs(d['A'] - d['B']) >= 0.05 and max(d.values()) >= 0.45, u=a, xoay=_goc(a, 500, 400), nhan=d)
    elif du(c, 22):
        kq.update(loai='tong_hop', trang='C', u=c, xoay=_goc(c, 700, 400))
    else:
        kq.update(loai='', trang='', u=None, xoay=0)
    return kq


def cat_cac_ngay(t):
    """Ba ngày của trang → [(thứ, ảnh, độ nét)]; ngày nằm ngoài ảnh thì bỏ. Độ nét đã nhân phần ngày thấy được: nhiều ảnh cùng một thứ thì chọn ảnh điểm cao nhất."""
    dau = 2 if t['trang'] == 'A' else 5
    tl = min(1.35, max(0.8, 1.15 * _ti_le(t['u'], 700, 500)))
    ra = []
    for i in range(3):
        y = Y0 + i * CAO_NGAY
        c = cat(t['nho'], t['u'], X_TRAI, y - 8, X_PHAI, y + CAO_NGAY + 8, tl)
        if c is not None and c.shape[1] > 0.55 * (X_PHAI - X_TRAI) * tl:
            x = cv2.cvtColor(cv2.resize(c, (1000, max(1, int(c.shape[0] * 1000 / c.shape[1]))), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
            du = min(1.0, c.shape[0] / ((CAO_NGAY + 16) * tl)) * min(1.0, c.shape[1] / ((X_PHAI - X_TRAI) * tl))
            ra.append((dau + i, c, round(float(cv2.Laplacian(x, cv2.CV_32F).std()) * du ** 2, 1)))
    return ra


def cat_tong_hop(t):
    tl = min(1.3, max(0.7, 1.15 * _ti_le(t['u'], 750, 450)))
    x0, y0, x1, y1 = O_TONG_HOP
    return cat(t['nho'], t['u'], x0, y0, x1, y1, tl)


if __name__ == '__main__' and '--dung-khuon' in __import__('sys').argv:  # đổi ảnh khuôn thì chạy lại để tính đặc trưng
    for t_ in 'ABC':
        d_, m_ = dac_trung(cv2.imread(os.path.join(THU_MUC, t_ + '.png'), 0), 3500, 1700)
        np.savez_compressed(os.path.join(THU_MUC, t_ + '.npz'), diem=d_, mo_ta=m_.astype(np.uint8))
        print(t_, len(d_))
