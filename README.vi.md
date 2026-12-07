# Vibe to Production

**Mang thứ bạn đã xây tới. Giữ phần đang chạy tốt. Chuẩn hoá phần còn lại.**

> Trạng thái: `0.1.0-alpha.0`, chưa phát hành. Mọi kết quả dưới đây chạy **tại máy (LOCAL)**: một fixture tổng hợp và hai app công khai (RealWorld Express, OWASP NodeGoat). Kết quả đo: [BENCHMARKS.md](BENCHMARKS.md). English: [README.md](README.md).

<!-- opensilk:value:start -->
> **Đừng đốt token AI để xây lại cùng một hạ tầng doanh nghiệp.**
>
> Mỗi lần vibe-code một ứng dụng doanh nghiệp, AI lại dựng lại dữ liệu gốc, luồng chứng từ, phân quyền, cấu trúc cơ sở dữ liệu và tích hợp. Nếu phần lớn nền móng đó đã có sẵn thì sao?
>
> - Bắt đầu với 90% đã hoàn tất. Xây dựng với Dual Trust.
> - AI không cần xây lại nền móng. Con người không cần trở thành chuyên gia kỹ thuật. Cả hai tập trung vào nghiệp vụ.
> - Làm chủ mã nguồn và dữ liệu.
>
> <sub>Con số 90% là mục tiêu thiết kế, chưa phải kết quả đo. Bằng chứng: [opensilk-benchmarks](https://github.com/hoanganh8389/opensilk-benchmarks).</sub>
<!-- opensilk:value:end -->

Bạn đã có một ứng dụng đang chạy, có thể viết cùng trợ lý AI. Repo này giúp bạn biết còn thiếu gì để người khác tin dùng được, mà không vứt ứng dụng đi:

1. **Audit** chỉ đọc: repo có gì, làm gì, rủi ro ở đâu.
2. **Harden**: biến quy tắc nghiệp vụ thành ca kiểm chạy được, quyết định từng tài sản giữ hay đổi, sửa chỗ hỏng.
3. **Document** từ lượt chạy thật: hướng dẫn kèm ảnh chụp thật, bị từ chối khi ứng dụng đã đổi.
4. **Publish**: trang ứng viên phát hành, mỗi tuyên bố trỏ tới một ca kiểm đã đạt.

Repo cũ không phải mã bỏ đi. Đó là bản mô tả nghiệp vụ chính xác nhất đang có. Quyết định mặc định cho mọi tài sản là GIỮ.

## Bốn trụ cột

| Phần | Trụ cột | Câu hỏi |
|---|---|---|
| Chất lượng | Nghiệp vụ | Mỗi quy tắc có nguồn, người duyệt và ca kiểm đạt chưa? |
| Chất lượng | Kỹ thuật | Có bằng chứng chạy thật rằng ứng dụng từ chối đúng thứ phải từ chối không? |
| Sản phẩm hoá | Tài liệu | Hướng dẫn có mô tả đúng phiên bản này không? |
| Sản phẩm hoá | Thương mại | Mỗi câu công bố có bằng chứng không; tác giả, giấy phép, hỗ trợ đã nêu chưa? |

Không chấm điểm. Mỗi trụ cột là PASS, FAIL hoặc BLOCKED; một lỗi nghiêm trọng là trượt cổng.

## Chạy thử (khoảng hai phút, không cần CSDL)

Cần Node 22.13 trở lên.

```bash
npm install
npm test                         # 14 ca tự kiểm, có cả ca âm

node scripts/vtp.mjs audit examples/legacy-order-desk
node scripts/vtp.mjs gate  examples/legacy-order-desk/vtp/gates.json --allow-run yes
```

`examples/legacy-order-desk` là sổ đơn hàng nhỏ, viết theo kiểu bản đầu tiên. Cổng báo các quy tắc đúng là PASS và sáu lỗi cài sẵn là FAIL. Chạy tiếp bản đã gia cố, hướng dẫn và hộ chiếu sản phẩm:

```bash
node scripts/vtp.mjs gate     examples/order-desk-preserve/vtp/gates.json --allow-run yes
node scripts/vtp.mjs docs     examples/order-desk-preserve/vtp/walkthrough.json \
                              --gate-report examples/order-desk-preserve/.vtp/gates.report.json
node scripts/vtp.mjs passport examples/order-desk-preserve/vtp/passport.json
```

Hộ chiếu trả `NOT_A_RELEASE_CANDIDATE` vì fixture không có đầu mối hỗ trợ, và công cụ không tự bịa.

So hai lượt chạy theo từng ca. Ở đây hai bản khác nhau đúng ở các lỗi cài sẵn, thêm phần thiếu hướng dẫn và giấy phép:

```bash
node scripts/vtp.mjs compare examples/legacy-order-desk/.vtp/gates.report.json \
                             examples/order-desk-preserve/.vtp/gates.report.json
```

## Giữ, bọc, nối, thay

Chuyển stack chỉ là một trong bốn hướng và phải có lý do:

| Hướng | Nghĩa |
|---|---|
| preserve | gia cố tại chỗ |
| connect | để hệ thống chạy nguyên, nối qua hợp đồng |
| refactor | thay dần từng phần nền |
| recompose | giữ giao diện và quy tắc, đặt lên nền dùng chung như [OpenSilk](https://github.com/hoanganh8389/open-silk) |

Fixture đã đi hai hướng và được đo: [docs/research/POC-RESULTS.md](docs/research/POC-RESULTS.md). Cả hai đạt cùng 20 ca kiểm với cùng một giao diện. Giao diện gốc được giữ nguyên trong lúc so; ngày 2026-12-07 cả hai nhánh thêm màn đăng nhập, đăng xuất mặc định và ba ca kiểm cho nó. Với phạm vi nhỏ đó, gia cố tại chỗ là đáp án đúng và rẻ hơn; trang kết quả nêu khi nào hướng kia thắng.

## Tái sử dụng, không xây trùng

- **Đặc tả nghiệp vụ:** `clone_everything_spec@2` của [clone-everything](https://github.com/hoanganh8389/clone-everything). VTP viết tài liệu nghiệp vụ rồi gọi công cụ đó, chỉ thêm tệp truy vết nguồn đi kèm.
- **Tiếp nhận Excel, ảnh chụp:** excel-to-anything, screenshot-to-anything.
- **Nền cho hướng recompose:** tarball phát hành của OpenSilk, không sửa.
- **Quy tắc bàn giao, kiểm thử, học năng lực:** chuẩn của bizcity-platform.

Chi tiết: [ECOSYSTEM-AUDIT](docs/research/ECOSYSTEM-AUDIT.md), [TOOL-DECISIONS](docs/research/TOOL-DECISIONS.md), [ADR-0001](docs/adr/0001-reuse-not-rebuild.md), [OPENSILK-GAPS](docs/research/OPENSILK-GAPS.md).

## Giới hạn của bản alpha

- Ngoài fixture, mới có hai app công khai đi qua audit và cổng tĩnh, chưa chạy app nào ([EXTERNAL-RESULTS](docs/research/EXTERNAL-RESULTS.md)). Luật rủi ro tĩnh chỉ bắt được 2/9 lỗ hổng đã biết của NodeGoat: đó là chỗ để reviewer xem, không phải công cụ quét bảo mật. Chưa có dịch vụ PHP hay Python, chưa có app đối chứng nội hệ.
- Chưa kiểm sao lưu, phục hồi, nâng cấp, cách ly đơn vị, tải, khả năng truy cập.
- Hướng dẫn xuất Markdown kèm ảnh. Chưa có PDF, Word, video.
- Khuôn báo cáo là bản nháp (`@0`), chưa phải báo cáo conformance của nền tảng.
- Mọi kết quả là LOCAL. Chưa có CI.

<!-- opensilk:scoreboard:start -->
## Tầm nhìn và bảng chỉ số cho ứng dụng doanh nghiệp do AI xây dựng

**Tầm nhìn:** Bất kỳ ai cũng có thể dùng AI để tự xây dựng và sở hữu phần mềm tin cậy.

**Sứ mệnh:** Dân chủ hoá quyền làm chủ công nghệ, dữ liệu và nghiệp vụ, để con người và AI xây, dùng, thay thế và nâng cấp ứng dụng độc lập như một hệ thống xuyên suốt, tin cậy, tự chủ.

**North Star:** Thời gian và chi phí để biến một ý định nghiệp vụ thành kết quả đúng, an toàn, kiểm chứng được và duy trì được, không phải số dòng code sinh ra.

| Chỉ số North Star | Mục tiêu D90 | Mục tiêu D365 |
| --- | ---: | ---: |
| PE03 · Cost per accepted app reduction | ≥ 40 % | ≥ 60 % |
| PE04 · Time to trusted app reduction | ≥ 50 % | ≥ 70 % |
| AD11 · Organic agent selection rate | ≥ 15 % | ≥ 35 % |
| BR03 · Business reuse rate | ≥ 40 % | ≥ 65 % |
| FW01 · Verified learning conversion | ≥ 75 % | ≥ 95 % |
| FW03 · Known error recurrence | ≤ 15 / 1000 runs | ≤ 4 / 1000 runs |
| TR08 · Context continuity task success | ≥ 90 % | ≥ 98 % |
| AP01 · Repeat adoption | ≥ 35 % | ≥ 60 % |
| AP03 · Verified cross-app agent task rate | ≥ 90 % | ≥ 98 % |

<sub>Đây là mục tiêu R&D, chưa phải kết quả đo; baseline đang được đo. Trạng thái sống, bằng chứng và cả 59 chỉ số: [Bảng chỉ số áp dụng OpenSilk](https://github.com/hoanganh8389/opensilk-growth/blob/main/reports/scoreboard.vi.md) · chiến lược: [Bizcity Agent-Centric](https://github.com/hoanganh8389/bizcity-platform/blob/main/docs/strategy/BIZCITY-AGENT-CENTRIC-STRATEGY.md).</sub>
<!-- opensilk:scoreboard:end -->

<!-- opensilk:ecosystem:start -->
## Hệ sinh thái OpenSilk

| Repo | Vai trò |
| --- | --- |
| [opensilk-skills](https://github.com/hoanganh8389/opensilk-skills) | Danh mục Agent Skills và plugin marketplace cho Claude Code |
| [opensilk-benchmarks](https://github.com/hoanganh8389/opensilk-benchmarks) | Bằng chứng: benchmark token và chi phí tái lập được |
| [opensilk-growth](https://github.com/hoanganh8389/opensilk-growth) | Phân phối: tuyên bố giá trị, từ khoá, audit SEO |
| [opensilk-agent-kit](https://github.com/hoanganh8389/opensilk-agent-kit) | Bắt đầu ở đây: skill + lõi ghim + công cụ `plan/fetch/verify` |
| [opensilk-erp-kit](https://github.com/hoanganh8389/opensilk-erp-kit) | ERP: bán hàng, mua hàng, kho, kế toán, khách hàng |
| [opensilk-accounting-kit](https://github.com/hoanganh8389/opensilk-accounting-kit) | Phần mềm kế toán, hoặc ghi sổ mọi ứng dụng vào sổ cái thật |
| [opensilk-crm-kit](https://github.com/hoanganh8389/opensilk-crm-kit) | CRM: một contact_id xuyên kênh, hộp thư |
| [clone-everything](https://github.com/hoanganh8389/clone-everything) | Một tài liệu nghiệp vụ → một ứng dụng trong 10 phút |
| [excel-to-anything](https://github.com/hoanganh8389/excel-to-anything) | Một file Excel → một ứng dụng chạy được |
| **vibe-to-production** (repo này) | Ứng dụng bạn đã làm cùng AI → bằng chứng sẵn sàng đưa vào sử dụng |
| [open-silk](https://github.com/hoanganh8389/open-silk) | Lõi `@bizcity/*`: dữ liệu gốc, chứng từ, đồng bộ |
| [open-ketoan](https://github.com/hoanganh8389/open-ketoan) | Lõi kế toán (Việt Nam, sổ kép) |
| [open-cake](https://github.com/hoanganh8389/open-cake) | Khung khách hàng (CRM web) |
| [open-kiot](https://github.com/hoanganh8389/open-kiot) | POS bán lẻ cho chuỗi cửa hàng (P0: thiết kế, chưa có mã) |

_Bớt xây hạ tầng. Xây thêm nghiệp vụ. Làm chủ mã nguồn. Làm chủ dữ liệu._
<!-- opensilk:ecosystem:end -->

## Giấy phép

MIT cho repo này. `examples/order-desk-opensilk` liên kết lõi OpenSilk nên theo GPL-2.0-or-later.

<!-- opensilk:footer:start -->
---

## [Clone Everything](https://github.com/hoanganh8389/clone-everything)

**Bắt đầu với 90% đã hoàn tất.**

Một tài liệu nghiệp vụ. Một ứng dụng. 10 phút.

Không cần xây dựng mọi thứ từ đầu. Chỉ cần tập trung vào nghiệp vụ đặc thù của bạn.

Phát triển nhanh. Tin cậy. Kết nối xuyên suốt.

**[Powered by OpenSilk](https://github.com/hoanganh8389/open-silk).**

⭐ [Star OpenSilk trên GitHub](https://github.com/hoanganh8389/open-silk) · [Báo lỗi](https://github.com/hoanganh8389/vibe-to-production/issues) — Được xây dựng công khai bởi nhóm OpenSilk.

<sub>Con số 90% là mục tiêu thiết kế, chưa phải kết quả đo.</sub>
<!-- opensilk:footer:end -->

<!-- opensilk:contact:start -->
**Liên hệ:** Johnny Chu (Chu Hoàng Anh)

📞 0931576886 · ✉️ [hoanganh.itm@gmail.com](mailto:hoanganh.itm@gmail.com) · [x.com/hlvchu](https://x.com/hlvchu) · [x.com/johnnychubiz](https://x.com/johnnychubiz) · [bizcity.vn](https://bizcity.vn)
<!-- opensilk:contact:end -->
