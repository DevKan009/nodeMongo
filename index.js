import 'dotenv/config';
import express from 'express';
import { connectMongoDB } from './connection.js';
import userRoutes from './routes/user.route.js';
import { auth } from './middlewares/auth.middleware.js';
const PORT = 8000

const app = express();


const connection = connectMongoDB(process.env.CONNECTION_URL)
    .then((connection) => {
        console.log(`MongoDB Connected! ${connection}`);
    });
console.log(connection);

app.use(express.json());
app.use(auth);


app.use('/user', userRoutes);


app.listen(process.env.port ?? PORT, () => {
    console.log(`The app is running on PORT ${PORT}`);
});
