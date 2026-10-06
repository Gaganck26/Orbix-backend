const express = require("express");
const cors = require("cors");
const multer = require("multer");
const app = express();
const fs = require("fs");
const path = require("path");
const PORT = 5001;

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

const rooms = {};
const storage = multer.diskStorage({

    destination: function (req, file, cb) {

        cb(null, "uploads/");

    },

    filename: function (req, file, cb) {

        const fileName =
            Date.now() + "-" + file.originalname;

        cb(null, fileName);

    }

});


const upload = multer({
    storage: storage
});


// Home route
app.get("/", (req, res) => {
    res.send("PicConnect Backend Server is Running!");
});


// Create Room API
app.post("/api/rooms", (req, res) => {

    const roomId = Math.random()
        .toString(36)
        .substring(2, 10)
        .toUpperCase();

    rooms[roomId] = {
        roomId: roomId,
        users: [],
        files: [],
        createdAt: new Date()
    };

    res.status(201).json({
        message: "Room created successfully",
        roomId: roomId
    });
});


// =================================
// JOIN ROOM API
// =================================

app.post("/api/rooms/:roomId/join", (req, res) => {

    const roomId = req.params.roomId;
    const username = req.body.username;

    if (!rooms[roomId]) {
        return res.status(404).json({
            message: "Room not found"
        });
    }

    if (!username) {
        return res.status(400).json({
            message: "Username is required"
        });
    }

    if (rooms[roomId].users.length >= 10) {
        return res.status(400).json({
            message: "Room is full. Maximum 10 users allowed."
        });
    }

    const user = {
        id: Date.now(),
        username: username
    };

    rooms[roomId].users.push(user);

    res.status(200).json({
        message: "User joined successfully",
        roomId: roomId,
        user: user
    });

});
app.get("/api/rooms/:roomId", (req, res) => {

    const roomId = req.params.roomId;


    if (!rooms[roomId]) {

        return res.status(404).json({
            message: "Room not found"
        });

    }


    res.status(200).json(rooms[roomId]);

});
app.post(
    "/api/rooms/:roomId/upload",

    upload.single("file"),

    (req, res) => {

        const roomId = req.params.roomId;


        if (!rooms[roomId]) {

            return res.status(404).json({
                message: "Room not found"
            });

        }


        if (!req.file) {

            return res.status(400).json({
                message: "No file uploaded"
            });

        }


        const file = {

            id: Date.now(),

            originalName: req.file.originalname,

            fileName: req.file.filename,

            fileType: req.file.mimetype,

            size: req.file.size,

            uploadedAt: new Date()

        };


        rooms[roomId].files.push(file);


        res.status(201).json({

            message: "File uploaded successfully",

            file: file

        });

    }
);
app.get("/api/rooms/:roomId/files", (req, res) => {

    const roomId = req.params.roomId;


    if (!rooms[roomId]) {

        return res.status(404).json({
            message: "Room not found"
        });

    }


    res.status(200).json({

        roomId: roomId,

        files: rooms[roomId].files

    });

});

app.delete(
    "/api/rooms/:roomId/files/:fileId",
    (req, res) => {

        const roomId = req.params.roomId;
        const fileId = Number(req.params.fileId);

        // Check room
        if (!rooms[roomId]) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        // Find file
        const fileIndex = rooms[roomId].files.findIndex(
            file => file.id === fileId
        );

        // Check file
        if (fileIndex === -1) {
            return res.status(404).json({
                message: "File not found"
            });
        }

        // Get file details
        const file = rooms[roomId].files[fileIndex];

        // File location
        const filePath = path.join(
            __dirname,
            "uploads",
            file.fileName
        );

        // Delete physical file
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Delete file information from room
        rooms[roomId].files.splice(fileIndex, 1);

        res.status(200).json({
            message: "File deleted successfully"
        });

    }
);


// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

app.get("/api/rooms/:roomId", (req, res) => {

    const roomId = req.params.roomId;


    if (!rooms[roomId]) {

        return res.status(404).json({

            message: "Room not found"

        });

    }


    res.json(rooms[roomId]);

});

