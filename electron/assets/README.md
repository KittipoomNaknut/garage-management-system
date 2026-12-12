# App Icons

วางไฟล์ icon ในโฟลเดอร์นี้:

- `icon.ico` — Windows (256×256 px แนะนำ, multi-size ICO)
- `icon.png` — Linux (512×512 px)

## สร้าง icon.ico จาก PNG (ต้องการ ImageMagick)

```bash
convert icon.png -resize 256x256 icon.ico
```

หรือใช้ online tool: https://convertio.co/png-ico/
