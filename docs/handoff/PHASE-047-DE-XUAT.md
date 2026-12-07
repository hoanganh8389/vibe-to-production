# OpenSilk "Phase 0.47" — đề xuất sau audit và PoC

Ngày 2026-12-07. Trạng thái: **đề xuất, chờ chủ dự án và lane R quyết định.** Tài liệu này nằm ở repo `vibe-to-production` (working tree cục bộ), chưa có dòng nào được ghi vào `open-silk`: chưa giữ chỗ ở CLAIMS, chưa mở PR, chưa lập ca CLL.

Căn cứ: `docs/research/ECOSYSTEM-AUDIT.md`, `docs/research/OPENSILK-GAPS.md`, `docs/research/POC-RESULTS.md`. Bản đọc open-silk: commit `9ac73ea35c`, bản phát hành `v0.8.0-beta.10`.

## 1. Kết luận chính

1. **PoC lắp ghép đạt mà không sửa một dòng lõi.** App `examples/order-desk-opensilk` cài lõi từ tarball phát hành, chạy qua Runner, giữ nguyên giao diện cũ từng byte, nhập dữ liệu cũ đối soát khớp 10/10, và đạt cùng 17 ca kiểm với bản gia cố tại chỗ (nay 20 ca, thêm AT-16…18 về đăng nhập, đăng xuất ngày 2026-12-07; vẫn giống nhau). Đây là một fixture tổng hợp, chưa phải consumer thật.
2. **Phần lớn việc của 0.47 là tài liệu và mẫu, không phải mã lõi.** Trong 11 điểm vướng, 8 điểm xử lý được ngoài lõi hoặc bằng tài liệu. Chỉ 2 điểm là ứng viên mở rộng tối thiểu, và cả hai cần consumer thứ hai trước khi xét.
3. **Không nên mở phase mới.** Repo có PHASE-001…006 (ba chữ số); UAR là workstream nối PHASE-004 W3 và PHASE-005. Nội dung 0.47 trùng phần lớn với UAR-05A/05B/05C và UAR-AT-26/27/30.

## 2. Đề xuất cách ghi

| Lựa chọn | Nội dung | Nhận xét |
|---|---|---|
| **A (đề xuất)** | Ghi 0.47 thành nhóm việc con của workstream UAR, giữ "0.47" làm bí danh trong tài liệu VTP. Mỗi việc một dòng CLAIMS theo lane | Không nhảy số, không tạo phase song song, không chặn đường găng UAR-05B |
| B | Mở một phase ba chữ số mới cho "Application Adoption" | Chủ dự án cần xác nhận số còn trống; thêm một phase song song với workstream UAR đang chạy |
| C | Không ghi gì ở open-silk, chỉ giữ ở VTP cho tới khi có consumer thật | An toàn nhất, nhưng các sửa tài liệu rẻ (G-1, G-8, G-9) sẽ chậm |

Mã `P047-*` dưới đây là bí danh. Mã chính thức do chủ dự án và lane R đặt.

## 3. Bảng việc, ghép vào việc đã có

| Bí danh | Việc | Ghép vào | Lane đề xuất | Loại CLL gợi ý | Trạng thái sau PoC |
|---|---|---|---|---|---|
| P047-00 | Audit, ghim bản, ma trận năng lực | — | (đã làm ở VTP) | — | xong, xem ECOSYSTEM-AUDIT |
| P047-01 | Fixture A: giữ UI cũ, backend qua bản phát hành | UAR-AT-01, View Framework S005 | VTP (consumer) | — | **đạt trên fixture** |
| P047-02 | Fixture B: logic và dữ liệu cũ, diễn tập nhập | UAR-05C, UAR-AT-30 | VTP + lane T xem | — | nhập và đối soát đạt; **chưa** diễn tập phục hồi |
| P047-03 | Fixture C: dịch vụ PHP hoặc Python giữ runtime, nối qua webhook hoặc sync | ports, sync, outbox | VTP + lane T xem | — | **chưa làm** |
| P047-04a | Tài liệu: cách cài từ Release (cờ `--ignore-workspace`), làm mới `API.md`, ghim lại template | bước phát hành của lane R | R | CAP-6 | G-1, G-8 |
| P047-04b | Tài liệu: app độc lập lưu dữ liệu ở đâu (`mod_<key>` hay bảng public có policy) | PHASE-005 | T | CAP-6 | G-9 |
| P047-04c | Mẫu "giữ giao diện cũ": phục vụ tệp tĩnh và lớp chuyển tiếp trong `extend(app)`, parser JSON khoan dung trong phạm vi riêng, giới hạn của khoá idempotency sinh hộ | docs UAR 30 | T (hoặc VTP viết, lane T duyệt) | CAP-7 | G-5, G-6, G-7; mã mẫu có sẵn ở fixture |
| P047-04d | Nhật ký runtime ghi vào thư mục app (`data/nhat-ky/…`) | Failure Ledger | I | CAP-6 hoặc FL | G-4 |
| P047-05a | Đăng nhập, vai trò, quyền cho app trên Runner qua mặt tiền công khai | UAR-05A (open-cake cũng cần) | R | **CAP-3, cần Core Admission** | G-2; hiện app phải import sâu `@bizcity/platform` |
| P047-05b | Thao tác tạo đơn vị và người dùng đầu tiên lúc triển khai | UAR-05C | R | **CAP-3, cần Core Admission** | G-3; fixture đang ghi thẳng bảng lõi, trái tài liệu UAR 30 |
| P047-06 | Introspection cho VTP: snapshot, diff, lock | UAR-02 | I | — | **chưa thử**; không đề xuất thêm trường nào |
| P047-07 | Ma trận consumer, diễn tập nâng cấp và phục hồi, báo cáo lean | UAR-AT-11 tương ứng | I + R | CAP-8 | **chưa làm** |
| P047-08 | Bàn giao, quyết định phát hành | lane R | R | — | chờ |

## 4. Core Admission cho hai ứng viên CAP-3

Trả lời theo bảy câu của Lean Dual Trust §3.1. Canon đang ở trạng thái `proposed-for-repository-adoption`, nên đây là cách trình bày, chưa phải thủ tục bắt buộc.

| Câu hỏi | P047-05a: mặt tiền đăng nhập và vai trò | P047-05b: tạo đơn vị và người dùng đầu |
|---|---|---|
| 1. Chủ và ranh giới tin cậy | lõi (auth); app chỉ khai vai trò và quyền | lõi (identity); thao tác triển khai, vai trò migration |
| 2. Đã có chưa | có mã (`AUTH_ACTIONS`, `registerRoles`, `registerModulePermissions`), chưa có ở mặt tiền | chưa thấy thao tác công khai nào |
| 3. Vì sao extension không đủ | đủ, bằng phụ thuộc trực tiếp vào `@bizcity/platform`. Cái giá là app vượt quy ước "chỉ import server và module-sdk" | không đủ: không có đường hợp lệ, app phải ghi bảng lõi |
| 4. Bất biến cần giữ ở đâu | không đổi hành vi; chỉ xuất lại | mật khẩu băm bằng hàm của lõi, không tạo trùng mã đơn vị, có dấu vết audit |
| 5. Dấu chân | 0 gói, 0 bảng, vài dòng xuất lại hoặc một tuỳ chọn Runner | 0 gói, 0 bảng, một hàm cạnh `migrate` và `installModules` |
| 6. Test chứng minh | app mẫu tarball chỉ import hai gói vẫn đăng nhập được | tạo đơn vị trên CSDL trống, chạy lại không tạo trùng |
| 7. Duyệt và tương thích | lane R; thêm bề mặt công khai nên cần kiểm `be-mat` và `api-surface` | lane R + chủ dự án; cần ADR |

Khuyến nghị: **05a làm bằng tài liệu trước** (ghi rõ phụ thuộc trực tiếp là cách được hỗ trợ), chỉ xuất lại khi open-cake hoặc open-ketoan cùng cần. **05b đáng xét sớm hơn** vì hiện không có đường đúng. Cả hai mới có một app nêu nhu cầu, và app đó là fixture.

## 5. Điều không đề xuất

- Không thêm gói, dịch vụ, bảng hay registry nào vào lõi.
- Không thêm khung microfrontend, adapter vạn năng, hay runtime plugin đa ngôn ngữ.
- Không thêm trường "sản phẩm", mô tả thương mại hay công cụ tài liệu vào registry của lõi.
- Không đổi schema `bizcity_conformance_report@1` cho VTP ở đợt này.
- Không chạy mã PHP hay Python trong Runner.

## 6. Ánh xạ nghiệm thu AT047 sang kết quả

| AT | Trạng thái | Bằng chứng hoặc lý do |
|---|---|---|
| AT047-01 cài từ bản phát hành, không copy lõi | **đạt trên fixture (LOCAL)** | `examples/order-desk-opensilk/package.json` ghim URL tarball beta.10; không symlink, không workspace |
| AT047-02 UI cũ giữ được, máy chủ từ chối yêu cầu trái quyền | **đạt trên fixture (LOCAL)** | ba tệp `public/` trùng byte; ca AT-07, AT-08 |
| AT047-03 logic cũ qua action, đúng kỳ vọng nghiệp vụ | **đạt trên fixture (LOCAL)** | AT-01…06; idempotency chỉ thoả hình thức (G-7) |
| AT047-04 chéo đơn vị, chéo vai trò | **một nửa**: chéo vai trò đạt; chéo đơn vị **chưa kiểm** | CSDL thử dùng superuser |
| AT047-05 sai phụ thuộc, lệch lock | **chưa kiểm**; gặp tình cờ `MODULE_IMMUTABLE` | — |
| AT047-06 diễn tập dữ liệu cũ | **một nửa**: id, số bản ghi, tổng khớp; **chưa** phục hồi | `tools/import-legacy.mjs` |
| AT047-07 dịch vụ ngoài | **chưa làm** | fixture C |
| AT047-08 snapshot registry | **chưa làm** | — |
| AT047-09 đổi quy tắc làm cũ bằng chứng | **đạt ở VTP** | digest cây nguồn; test "stale evidence" |
| AT047-10 start không migrate, vai trò không đặc quyền | **một nửa**: start không migrate đúng; vai trò đặc quyền chỉ cảnh báo ở dev | readiness `role: warn` |
| AT047-11 nâng cấp và rollback | **chưa làm** | — |
| AT047-12 tài chính | không áp dụng cho fixture | — |
| AT047-13 VTP sinh hồ sơ ngoài lõi | **đạt (LOCAL)** | hướng dẫn và ảnh chụp sinh ở VTP |
| AT047-14 app ngoài UAR không bị ép đổi stack | **đạt trên fixture (LOCAL)** | nhánh preserve; kế hoạch chọn preserve |
| AT047-15 ca âm, fail-closed | **đạt ở VTP** | 14 ca tự kiểm |
| AT047-16 báo cáo lean có nền và chênh lệch | **một phần**: có số của app, **chưa** đo dấu chân lõi trước và sau (không có thay đổi lõi để đo) | POC-RESULTS §3 |

## 7. Lean scorecard, số đang có

| Chỉ số | Giá trị | Ghi chú |
|---|---|---|
| App đạt cổng không sửa kernel | 1 trên 1 | fixture, không phải consumer thật |
| Thay đổi lõi | 0 gói, 0 bảng, 0 dòng | — |
| Tài sản giữ nguyên ở nhánh lắp ghép | 3 trên 3 tệp giao diện; 5 trên 5 quy tắc | quy tắc được viết lại thành action, công thức giữ nguyên |
| Dấu chân app nhận về | 96 gói, 59 MB, 47 bảng lõi | cho một app 4 bảng |
| Số điểm vướng | 6 gặp khi dựng, 11 ghi nhận | 0 cần sửa lõi để qua cổng |

Các chỉ số thời gian, token, chi phí và dấu chân lõi trước / sau **chưa đo**.

## 8. Câu hỏi cần chủ dự án quyết

1. Chọn cách ghi A, B hay C ở §2?
2. Lane nào nhận P047-04a…d (tài liệu) và có giữ chỗ ở CLAIMS không?
3. Ai lập quan sát CLL cho G-2 và G-3, từ repo nào? VTP không ghim lõi nên nằm ngoài phạm vi CLL; fixture `order-desk-opensilk` ghim lõi nhưng đang nằm trong repo VTP.
4. Giấy phép: app lắp trên lõi GPL-2.0-or-later thì phân phối thương mại theo hướng nào (G-10)?
5. Fixture kế tiếp: open-kiot (nhỏ, selfcheck 61/61) hay open-cake (lớn hơn, selfcheck đang trượt 8/9) làm đối chứng nội hệ?
