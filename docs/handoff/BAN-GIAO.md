# Bàn giao — Vibe to Production, đợt 1 (VTP-00 … VTP-06 ở mức fixture)

Ngày 2026-12-07. Người làm: phiên Claude theo brief `01-VIBE-TO-PRODUCTION-RD-MASTER` và `02-OPEN-SILK-PHASE-047`. Mọi kết quả là **LOCAL** (Windows 11, Node v24.15.0, pnpm 11.17.0, PostgreSQL 16 trong Docker). Không có CI. Chưa ai ngoài phiên này nghiệm thu.

## 1. Đã làm

| Mốc | Kết quả | Ở đâu |
|---|---|---|
| VTP-00 audit | 12 repo ghim commit, ma trận tái sử dụng, 19 công cụ ngoài được xét | `docs/research/ECOSYSTEM-AUDIT.md`, `TOOL-DECISIONS.md`, `raw/` |
| VTP-01 trích xuất chỉ đọc | intake, chỉ mục bằng chứng có `path:line`, che giá trị bí mật, cờ văn bản điều khiển agent | `scripts/lib/intake.mjs`, `extract.mjs` |
| VTP-02 AS-IS, TO-BE, kế hoạch | tài liệu nghiệp vụ qua `clone-everything check` đạt READY; sidecar truy vết; kế hoạch 5 quyết định có kiểm | `examples/legacy-order-desk/vtp/` , `provenance.mjs`, `plan.mjs` |
| VTP-03 PoC lắp ghép OpenSilk | app độc lập trên tarball `v0.8.0-beta.10`, giữ UI từng byte (tới 2026-12-07; sau đó hai nhánh dùng chung màn đăng nhập, đăng xuất mặc định), nhập dữ liệu cũ đối soát 10/10, 0 dòng sửa lõi | `examples/order-desk-opensilk/` |
| VTP-04 cổng chất lượng | 17 ca kiểm; bản gốc FAIL đúng 7 ca lỗi cài sẵn; hai nhánh đối chứng PASS | `scripts/lib/gate.mjs`, `docs/research/evidence/` |
| VTP-05 tài liệu | một kịch bản sinh hướng dẫn + 5 ảnh thật; phát hiện lệch tài liệu; bằng chứng cũ bị từ chối | `scripts/lib/docs.mjs`, `examples/*/docs/manual/` |
| VTP-06 gói thương mại | hộ chiếu sản phẩm; từ chối khi thiếu dữ kiện của chủ | `scripts/lib/passport.mjs` |
| Skill | `SKILL.md` + 4 tham chiếu theo trụ cột | `skills/vibe-to-production/` |
| Phase 0.47 | đề xuất cách ghi, bảng việc, Core Admission cho 2 ứng viên, ánh xạ AT047 | `docs/handoff/PHASE-047-DE-XUAT.md` |

## 2. Bằng chứng chạy máy (lượt cuối)

| Lệnh | Mã thoát | Kết quả |
|---|---|---|
| `npm test` | 0 | 14 đạt, 0 trượt, 0 bỏ qua |
| `vtp gate examples/legacy-order-desk/vtp/gates.json --allow-run yes` | 1 | FAIL (đúng thiết kế: 7 lỗi cài sẵn) |
| `vtp gate examples/order-desk-preserve/vtp/gates.json --allow-run yes` | 0 | PASS: 19 PASS, 1 NOT_APPLICABLE (AT-16…18 thêm 2026-12-07) |
| `vtp gate examples/order-desk-opensilk/vtp/gates.json --allow-run yes` | 0 | PASS: 19 PASS, 1 NOT_APPLICABLE (AT-16…18 thêm 2026-12-07) |
| `vtp provenance …/traceability.json` | 0 | 6 observed, 9 human-approved, 2 câu hỏi mở |
| `vtp plan …/adoption-plan.json` | 0 | preserve: 2 KEEP, 2 ADAPT, đã duyệt (người duyệt là tác giả fixture) |
| `clone-everything check …/business-doc.md` (bản clone `e557ae3`) | 0 | READY |
| `vtp passport …` (cả hai nhánh) | 1 | NOT_A_RELEASE_CANDIDATE: thiếu đầu mối hỗ trợ |

Báo cáo cổng của ba bản: `docs/research/evidence/*.gates.report.{md,json}`.

## 3. Chưa làm

- Đo thời gian, token, chi phí từng nhánh. Không có số, không ước lượng.
- Fixture C (dịch vụ PHP hoặc Python), fixture D (open-kiot hoặc open-cake), ứng dụng thật ngoài hệ sinh thái.
- Diễn tập nâng cấp lõi, sao lưu và phục hồi, rollback.
- Cách ly đơn vị dưới vai trò CSDL không đặc quyền.
- Cổng tài chính qua Open-Kế toán (fixture không có tác động kế toán).
- Snapshot và diff registry, lock của app.
- PDF, Word, video; trang giới thiệu; xuất marketplace.
- CI, release, đăng ký repo ở opensilk-growth, benchmark ở opensilk-benchmarks (cần 5 lượt đạt mỗi nhánh; hiện có 1).
- VTP-07 (vòng đời, alpha công khai).

## 4. Vướng và quyết định cần chủ dự án

1. **Repo chưa tồn tại trên GitHub** (`hoanganh8389/vibe-to-production`: không tìm thấy). Working tree ở `D:\projects\vibe-to-production`, đã `git init`, **chưa commit, chưa push**. Cần chủ tạo repo hoặc cho phép tạo, và quyết định công khai hay riêng tư.
2. **Người duyệt kỳ vọng nghiệp vụ.** Ở fixture, người duyệt là "tác giả fixture". Với app thật, ai ký?
3. **Phase 0.47 ghi theo cách nào** (A, B, C trong đề xuất), lane nào nhận phần tài liệu, ai lập quan sát CLL cho G-2 và G-3.
4. **Giấy phép** của app lắp trên lõi GPL khi phân phối thương mại.
5. **Chuẩn báo cáo.** Có mở `bizcity_conformance_report@1` cho công cụ ngoài không, hay VTP giữ khuôn riêng.
6. **Fixture kế tiếp** và nguồn app thật có quyền dùng.

### Chủ dự án đã quyết (2026-12-07)

<!-- [2026-12-07 Johnny Chu - Chu Hoàng Anh] VTP — quyết định của chủ: repo công khai, CLL -->

- **Mục 1:** tạo repo `hoanganh8389/vibe-to-production`, **công khai**.
- **Mục 3, CLL:** contributor của các repo thuộc hoanganh8389 (Johnny Chu) lập ca CLL khi chủ dự án đồng ý. **Ai làm việc nào thì người đó lập ca và chạy ca đó tới cùng.** Với G-2 (facade đăng nhập / vai trò) và G-3 (tạo tenant đầu tiên): người nhận làm sẽ lập ca CLL ở open-silk theo quy trình của open-silk. VTP không tự lập thay.

## 5. Rủi ro đã biết của bản này

- Heuristic tìm route và rủi ro mới thử trên một kiểu mã Node tự viết. Trên fixture có 2 cảnh báo giả và 1 lần bỏ sót ở bản đầu của cổng (đã sửa).
- Khuôn báo cáo `@0` có thể đổi.
- Fixture OpenSilk ghi thẳng bảng `tenants`, `users` khi nhập, và import sâu `@bizcity/platform`: trái tài liệu UAR, đã ghi ở G-2, G-3.
- `playwright-core` ghim 1.57.0 để khớp bản Chromium có sẵn trên máy; bản mới nhất là 1.65.2.

## 6. Hoàn tác

Mọi thứ nằm ngoài các repo khác. Xoá để hoàn tác:

- `D:\projects\vibe-to-production` (working tree);
- `D:\projects\vtp-ref` (bản clone chỉ đọc 14 repo + thư mục `_audit`);
- container Docker `vtp-pg` (cổng 127.0.0.1:55610), còn đang chạy.

Không repo, nhánh, worktree, CLAIMS, PR hay bản phát hành nào khác bị đụng tới.

## 7. Bước kế tiếp đề xuất (bốn bước)

1. Chủ trả lời các câu ở mục 4; tạo repo; commit đợt 1.
2. Chạy VTP trên một app thật nhỏ có giấy phép rõ (audit và cổng, chưa lắp ghép), ghi cả ca hỏng.
3. Fixture C: một dịch vụ PHP giữ runtime, nối qua webhook có chữ ký; thêm ca phục hồi và cách ly đơn vị cho nhánh OpenSilk.
4. Lane R / T xử lý nhóm tài liệu P047-04a…d; xét P047-05b sau khi có consumer thứ hai.

## 8. Sau khi chủ duyệt kế hoạch thu hẹp (2026-12-07 07:23 PM)
<!-- [2026-12-07 07:23 PM Johnny Chu - Chu Hoàng Anh] VTP — kết quả bước 1–2 của kế hoạch thu hẹp -->

- **Bước 1, chuyển lỗ hổng tài liệu:** đã soạn xong ở [YEU-CAU-LANE-R-T.md](YEU-CAU-LANE-R-T.md). Mọi điểm đã kiểm lại trên open-silk `8484870`. Chủ duyệt ("làm nhé"), dòng §6 đã gửi qua open-silk PR #470 (nhánh `docs/yeu-cau-tai-lieu-runner-vtp`, đo trên `main` `e44ee79`, chỉ sửa tài liệu). Chủ cho merge: commit merge `e3e4cba`, 2026-12-07. CI không chạy vì tài khoản GitHub bị khoá do thanh toán, nên chỉ có kiểm link tại máy.
- **Bước 2, bộ kiểm tương đương cho UAR-05B:** bỏ. Việc này trùng S045-13 / S045-4 và `uar-main.test.ts` của open-ketoan (`78c745b8`).
- **Bước 3, một app thật chỉ qua audit và cổng:** xong ở mức tĩnh, trên hai app công khai do phiên chọn: RealWorld Express (MIT) và OWASP NodeGoat (Apache-2.0). Kết quả ở [EXTERNAL-RESULTS](../research/EXTERNAL-RESULTS.md).
  - Phát hiện 3 lỗi nhận diện route của VTP; đã sửa, có ca kiểm âm. `npm test`: 15/15.
  - Luật rủi ro tĩnh bắt được 2/9 lỗ hổng đã biết của NodeGoat.
  - Cờ "thiếu kiểm quyền" đúng 1/15.
  - Cổng: NodeGoat FAIL, RealWorld BLOCKED (thiếu tệp LICENSE; quy tắc nghiệp vụ chưa có người duyệt).
  - Chưa chạy app nào: chạy mã bên thứ ba cần chủ duyệt và một sandbox CSDL.
- **Sau "tiếp" (2026-12-07):**
  - Đã soạn ca kiểm HTTP cho NodeGoat (`gates-http.json`): một ca đối chứng, và ba ca theo A7, A10, A3, kỳ vọng lấy từ bản sửa OWASP công bố.
  - Đã soạn tệp sandbox chỉ gắn `127.0.0.1:4410`.
  - Gate runner thêm form, kiểm header, và kỳ vọng cho bước đăng nhập; `npm test`: 16/16.
  - Lệnh dựng container bị bộ kiểm quyền của phiên chặn. Cần chủ cho phép chạy app có lỗ hổng cố ý trong Docker.
  - Khi app chưa chạy, cổng ra BLOCKED (đúng thiết kế).
- **Sau "cho chạy NodeGoat" (2026-12-07):**
  - Đã chạy trong Docker, chỉ gắn `127.0.0.1:4410`.
  - H0 (đối chứng) PASS; A7, A10, A3 FAIL thật. Với A7, đã kiểm dữ liệu thật bị đổi.
  - Lần đầu em đặt ca A3 sai chỗ (ở ghi chú thay vì hồ sơ). Ca đó ra PASS giả; em phát hiện nhờ đối chiếu đáp án và đã sửa.
  - Đã `down -v`. Image vẫn còn trên máy.
- **RealWorld (2026-12-07):**
  - Đã chạy trong Docker với PostgreSQL tạm, chỉ gắn `127.0.0.1:4420`, theo đúng README (không đặt `JWT_SECRET`).
  - Kỳ vọng lấy từ đặc tả RealWorld công khai và bộ kiểm `errors_authorization.hurl` của đặc tả.
  - Cổng FAIL, vì hai lý do:
    - token ký bằng khoá mặc định `superSecret` (có trong mã) được chấp nhận và mạo danh được user: lỗ hổng nghiêm trọng;
    - thân lỗi 403 lệch hợp đồng của đặc tả. Quyền sở hữu vẫn được kiểm (H1b PASS).
  - VTP đã sót lỗ hổng này ở bước tĩnh. Em sửa lại câu "phát hiện bí mật đúng" trong EXTERNAL-RESULTS.
  - `npm test`: 17/17. Đã `down -v`.
- **Luật `fallback-secret` (2026-12-07):** đã thêm vào intake, có ca kiểm dương và ca kiểm âm; `npm test` 18/18.
  - Đo trên 6 repo: 5 lần bắt. Gồm 3 chỗ đúng ở RealWorld, 1 fixture cố ý của open-ketoan, 1 chỗ trong test của open-cake; không còn báo nhầm.
  - Bản đầu có 1 báo nhầm ở open-silk và hash sai giá trị; cả hai đã sửa, có ca kiểm.
  - Cổng tĩnh RealWorld: BLOCKED → FAIL.
- **NodeGoat A1/A4/A8 (2026-12-07):** đã thêm 4 ca HTTP, chạy hai lần trên CSDL sạch, cả bốn FAIL thật. Với A8, đã kiểm dữ liệu bị đổi; với A1 `eval`, đã kiểm seed không có sẵn số 2.
  - Gộp cả hai lượt: bắt 8/9 lỗ hổng NodeGoat. Lượt tĩnh bắt 2/9, lượt HTTP bắt 7/8 lỗ hổng kiểm được qua HTTP. Sót A2 vì không quan sát được qua HTTP.
  - Lỗi của em: ca H4 đổi tên user làm hỏng bước đối chứng của H5. Em đã sửa và ghi lại. Việc còn mở: cách ly dữ liệu giữa các ca.
- **Cách ly ca kiểm (2026-12-07):** thêm `reset` (lệnh chạy trước mỗi ca), `--order reverse`, và bước `control` (đối chứng lỗi thì ca ra BLOCKED). `npm test` 20/20.
  - Đã tái hiện lỗi H4/H5: chỉ khi có `control` thì so trạng thái mới phát hiện được phụ thuộc. Với `reset`, 9/9 ca giống nhau ở cả hai thứ tự.
  - Bản đầu của `reset` treo test vì gọi tiến trình con đồng bộ; đã sửa.
  - Còn mở: lệnh so hai báo cáo cổng trong CLI.
- **`vtp compare` (2026-12-07):** so hai báo cáo theo trạng thái và bước quyết định; khác nhau thì thoát mã 1. `npm test` 22/22.
  - Bản gốc so với bản gia cố: khác 9 ca. Gồm 7 lỗi cài sẵn, cộng thiếu hướng dẫn và thiếu LICENSE.
  - Bản gia cố so với bản OpenSilk: giống cả 17 ca.
  - Lỗi trên đường đi: lần so đầu em đọc nhầm báo cáo cũ. Nguyên nhân là `vtp gate` ghi báo cáo vào `vtp/.vtp/`, trong khi README, skill và hộ chiếu đọc ở `<app>/.vtp/`. Em đã sửa mặc định của gate theo đúng quy ước, có ca kiểm.
- **Từ chối báo cáo cũ (2026-12-07):** `compare` tính lại digest mã nguồn của từng báo cáo. Nếu mã nguồn đã đổi, hoặc không tìm thấy mã nguồn, lệnh thoát mã 2; muốn bỏ qua phải ghi rõ `--allow-stale yes`. `npm test` 23/23.
  - Ca kiểm lần này em viết cùng lúc với mã, không chạy cho đỏ trước. Em đã ghi rõ điều này trong EXTERNAL-RESULTS.
- **Vá khoá JWT, đăng nhập và đăng xuất mặc định (2026-12-07, theo yêu cầu chủ dự án):**
  - RealWorld: bản vá `docs/research/external/realworld/fix-jwt-secret.patch` bỏ khoá mặc định `superSecret`. Thiếu `JWT_SECRET`, hoặc khoá ngắn hơn 32 ký tự, thì app không khởi động và nói rõ lý do. Bản clone không bị sửa: bản vá áp lúc build sandbox (`sandbox-fixed.compose.yml`, cổng `127.0.0.1:4421`). Ca H2 (token giả) từ FAIL sang PASS; hai ca mới H4, H5 (không khởi động khi thiếu khoá hoặc khoá ngắn) PASS. H1 vẫn FAIL như trước, do thân lỗi lệch đặc tả, không liên quan khoá. Chưa gửi upstream: việc này chủ dự án quyết.
  - Bộ ca đăng nhập mặc định, thêm vào cả hai nhánh Order Desk:
    - AT-16: đăng xuất thu hồi phiên ở máy chủ; dùng lại cookie cũ bị từ chối.
    - AT-17: sai mật khẩu và người dùng không tồn tại nhận cùng một thông báo.
    - AT-18: màn hình có form đăng nhập và nút đăng xuất.
  - Chạy trước khi sửa: AT-16 và AT-18 FAIL ở cả hai nhánh, AT-17 vốn đã PASS. Sau khi sửa, cả hai nhánh PASS (19 PASS, 1 N/A), hướng dẫn sinh lại có thêm luồng "Đăng xuất". `vtp compare` giữa hai nhánh: giống cả 20 ca.
  - Nhánh gia cố: thêm `/api/logout` và hạn phiên 8 giờ. Nhánh OpenSilk: `/api/logout` gọi `core.auth.logout` của lõi `v0.8.0-beta.10`; lõi thu hồi phiên thật (token cũ gửi lại bị 401), không sửa lõi.
  - Màn đăng nhập theo bố cục trang đăng nhập ERP của open-ketoan: nền xanh đậm, thẻ trắng có biểu tượng, nút xanh full-width. Mã giao diện viết mới cho repo này (MIT); không chép mã open-ketoan (GPL). Lõi OpenSilk đăng nhập bằng `tenantCode` (Mã đơn vị), `email`, `password`; Order Desk một đơn vị nên form chỉ có tên đăng nhập và mật khẩu.
  - Gate có thêm: `expect_output` cho ca lệnh, lưu và phát lại cookie (`save: cookie:sid`, `cookies`), `{{biến}}` trong kỳ vọng. `npm test` 25/25. Ca kiểm của gate được chạy đỏ trước trên server giả rồi mới xanh.
  - Lỗi trên đường đi: em sửa chú thích `main.mjs` sau khi đã chạy cổng. `vtp compare` từ chối vì báo cáo cũ; em chạy lại cổng và sinh lại hướng dẫn.
  - Còn mở: nhánh legacy chưa chạy với AT-16…18. Khung người dùng đầy đủ (tạo, khoá người dùng, đổi mật khẩu, nhiều đơn vị) nằm ở lõi OpenSilk; Order Desk chưa có màn hình cho phần đó.
- **Màn đăng nhập thuộc lõi (2026-12-07 10:10 PM, chủ chỉ đạo):** "UI UX signin, signout mặc định ở lõi open-silk". Lõi đã có phía máy chủ (`core.auth.*`, `core.users.*`) và mockup u1–u9 (chờ chủ duyệt), nhưng `@bizcity/web-shell` chưa có màn. Màn này thuộc lane I nên em không làm thay; đã ghi yêu cầu chủ → I ở LANES §6, open-silk PR #482 (chỉ sửa tài liệu). Màn đăng nhập trong hai ví dụ Order Desk là màn tạm, sẽ thay bằng màn lõi; các ca AT-16…18 giữ nguyên làm nghiệm thu. Em dừng phần quản lý người dùng ở Order Desk vì cùng lý do: màn u2…u8 là của lõi.
- **Legacy với AT-16…18:** AT-16, AT-18 FAIL (app gốc không có đăng xuất, ghi D7 trong bảng đáp án, không phải lỗi cài sẵn), AT-17 PASS. `npm test` 25/25.
