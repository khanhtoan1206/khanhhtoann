const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// 1. CỰC QUAN TRỌNG: Cho phép Server đọc các file HTML, CSS, ảnh trong cùng thư mục
app.use(express.static(__dirname));

let orderDatabase = [];

// Cấu hình Mailer
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'dangkhanhtoan890@gmail.com',
        pass: 'gulxzzvqctuhakkg' // App Password
    }
});

// 2. Định nghĩa trang chủ: Khi nhập link web sẽ hiện ngay index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// API lấy danh sách đơn hàng
app.get('/get-orders', (req, res) => {
    res.status(200).json(orderDatabase);
});

// API gửi đơn hàng
app.post('/send-order', async (req, res) => {
    const { orderId, time, total, items, customerEmail, customerName, customerPhone, customerAddress } = req.body;
    orderDatabase.unshift(req.body);

    const itemList = items.map(i => `
        <li style="padding: 10px 0; border-bottom: 1px dashed #eee;">
            <b>${i.name}</b> <br>
            <span style="color: #ee4d2d;">${i.price.toLocaleString()}đ</span>
        </li>
    `).join("");

    const mailOptions = {
        from: '"KT-SHOP 🛒" <dangkhanhtoan890@gmail.com>',
        to: `dangkhanhtoan890@gmail.com, ${customerEmail}`, 
        subject: `📦 ĐƠN HÀNG MỚI #${orderId} - ${customerName}`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; padding: 20px; border-radius: 10px;">
                <h2 style="color: #FE2C55; text-align: center;">THÔNG TIN ĐƠN HÀNG</h2>
                <p><b>Mã đơn:</b> ${orderId}</p>
                <p><b>Thời gian:</b> ${time}</p>
                <hr>
                <h4>Thông tin khách hàng:</h4>
                <p>👤 <b>Họ tên:</b> ${customerName}</p>
                <p>📞 <b>SĐT:</b> ${customerPhone}</p>
                <p>📍 <b>Địa chỉ:</b> ${customerAddress}</p>
                <hr>
                <h4>Danh sách sản phẩm:</h4>
                <ul style="list-style: none; padding: 0;">${itemList}</ul>
                <h3 style="color: #ee4d2d; text-align: right;">Tổng thanh toán: ${total}</h3>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        res.status(200).json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// 3. THAY ĐỔI CỔNG: Dùng cổng của hệ thống cấp phát (Render) hoặc 3000
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server LIVE at port: ${PORT}`));