# Bản nháp yêu cầu gửi lane R / T của open-silk (chưa gửi)

<!-- [2026-12-07 07:23 PM Johnny Chu - Chu Hoàng Anh] VTP — bước 1 kế hoạch thu hẹp (chủ duyệt "đồng ý, làm nhe"): soạn yêu cầu, chưa ghi vào open-silk -->

Trạng thái: **bản nháp nằm ngoài open-silk**. Chưa có PR, dòng CLAIMS hay dòng LANES nào. VTP không phải một lane, nên LANES §6 ("yêu cầu giữa hai lane") phải do chủ dự án hoặc một lane ghi. Chủ chọn một trong hai cách:

1. Chủ dán dòng ở mục 2 vào `docs/phases/LANES.md` §6 (PR chỉ-tài-liệu, "Từ → tới" = `chủ → R` hoặc `chủ → T`).
2. Chủ giao cho lane R/T tự nhận, rồi lane đó mở dòng CLAIMS cho phần mình làm.

Mọi điểm dưới đây đã kiểm lại trên open-silk `main` `8484870` lúc 07:23 PM ngày 2026-12-07 (bản clone chỉ đọc). Đây là bằng chứng chạy tại máy (LOCAL), chưa chạy CI.

## 1. Nội dung

Bốn điểm chỉ cần sửa tài liệu, không đổi mã lõi:

| Mã VTP | Vấn đề | Bằng chứng trên `8484870` | Đề xuất sửa (chỉ tài liệu) | Lane gợi ý |
|---|---|---|---|---|
| G-8a | Template tarball vẫn ghim `v0.8.0-beta.6`, trong khi bản mới nhất là `beta.10` | `templates/tarball-app/package.json:12-13` | thêm bước "nâng ghim template" vào danh sách phát hành | R (phát hành) |
| G-8b | Quy tắc "action ghi phải khai `sideEffects`" chỉ lộ ra khi khởi động báo lỗi | `packages/module-sdk/API.md`: 0 lần nhắc `sideEffects` | thêm một đoạn và một ví dụ vào `API.md` | T (SDK) |
| G-1 | `pnpm install --ignore-workspace` bỏ qua `blockExoticSubdeps: false`, nên cài tarball thất bại (pnpm 11.17) | template README dòng 31 có giải thích `blockExoticSubdeps`, nhưng không cảnh báo về cờ này | thêm một câu "đừng dùng `--ignore-workspace`" vào template README | R |
| G-4 | App chạy trên Runner được ghi `./data/nhat-ky/…` vào thư mục làm việc | `packages/platform/src/core/run-log.ts:28` (`DATA_DIR ?? './data'`); `DATA_DIR` không được nhắc trong `packages/server/README.md` hay template | ghi `DATA_DIR` và đường dẫn mặc định vào README của Runner; gợi ý thêm `data/` vào `.gitignore` của template | R |
| G-9 | App độc lập có hai cách lưu dữ liệu module: schema `mod_<key>` qua `ctx.data.module`, hoặc bảng `public` qua `runner.migrations[].legacy`. Không tài liệu nào nói app mới nên chọn cách nào | `docs/uar/00-AUDIT-GAP.md:35`, `docs/uar/20-HOP-DONG.md:49` | một câu trong 20-HOP-DONG: mặc định cho app mới, và khi nào dùng `legacy` | R (UAR) |

Không gửi các điểm sau:

- **G-5, G-6, G-7** (body rỗng, phục vụ tệp tĩnh, idempotency key): app tự xử lý được trong `extend`. VTP giữ chúng ở dạng mẫu (CAP-7), không đề nghị đổi lõi.
- **G-2, G-3** (facade đăng nhập / vai trò, tạo tenant đầu tiên): là ứng viên lõi, phải đi qua CLL và Core Admission. Ai lập quan sát CLL vẫn là câu hỏi mở cho chủ (BAN-GIAO §4.3).

## 2. Dòng §6 đề xuất (để chủ dán)

```markdown
| 2026-12-07 | chủ → R · T | Tài liệu cho app ngoài dùng Runner (VTP, đo trên `8484870`): (R) template tarball ghim `beta.6` ⇒ thêm bước nâng ghim khi phát hành; template README cảnh báo `--ignore-workspace` phá `blockExoticSubdeps`; README Runner ghi `DATA_DIR` (mặc định `./data/nhat-ky`); 20-HOP-DONG nói app mới chọn `mod_<key>` hay `legacy`. (T) `module-sdk/API.md` nêu quy tắc `sideEffects` cho action ghi. Chỉ tài liệu, không đổi mã. Chi tiết: vibe-to-production `docs/handoff/YEU-CAU-LANE-R-T.md`. | chờ R · T |
```

Đường dẫn trong dòng này trỏ tới một repo chưa tồn tại trên GitHub. Nếu chủ chưa tạo repo, bỏ câu "Chi tiết: …" hoặc dán bảng ở mục 1 vào thân PR.

## 3. Đã bỏ khỏi kế hoạch: bộ kiểm tương đương cho UAR-05B

Bước 2 của kế hoạch thu hẹp đề xuất dùng VTP để kiểm tương đương open-ketoan giữa đường cũ và `main-uar.ts`. Khi kiểm open-ketoan `main` `78c745b8`, phần này đã có chủ:

- `S045-13` (B4) đối soát P01–P12 giữa runtime cũ và UAR, có tiêm lỗi (AT-27), trong `docs/phases/PHASE-045-UAR-05B-TACH-RUNTIME/40-MASTER-CHECKLIST.md`.
- `S045-4` (`api-surface.json`, `accounting-baseline.json`) đã có dòng CLAIMS.
- `apps/api/test/uar-main.test.ts` đã so bề mặt route của hai đường.

Làm thêm ở VTP sẽ trùng việc của PHASE-045. VTP không làm. Nếu lane R muốn một công cụ chung để chạy cùng chuỗi request vào hai cài đặt, việc đó nên thuộc `S045-13`, không thuộc VTP.
