#  StockWatch - Automated Expiry Tracker 🛒

StockWatch is a full-stack web application designed to automate the process of tracking product expiry dates for both retail businesses and households. It leverages cloud-based Optical Character Recognition (OCR) to read dates from product labels, helping to reduce food waste and improve inventory management.

---

##  Key Features

* **Dual-User System:** Separate, tailored dashboards for **Shop Owners** and **Household Users**.
* **Automated Date Scanning:** Uses the **Google Cloud Vision API** to accurately scan and extract expiry dates from images in real-time.
* **Real User Authentication:** Secure user registration and login system with encrypted passwords and JWT tokens.
* **Database Integration:** All user and product data is persistently stored in a **MongoDB** cloud database.
* **Automated Email Notifications:** A scheduled backend job sends alerts via **SendGrid** for expiring items (2-3 months for shops, 1 week for households).
* **Recipe Recommendations:** Household users can get recipe suggestions based on their on-hand ingredients using the **Spoonacular API**.
* **Modern UI:** A clean, responsive interface with data visualization cards, a professional header, and an enhanced data table.

---

## 🛠️ Built With

This project was built using the MERN stack and several powerful APIs:

* **Frontend:** [React](https://reactjs.org/)
* **Backend:** [Node.js](https://nodejs.org/) & [Express.js](https://expressjs.com/)
* **Database:** [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) with [Mongoose](https://mongoosejs.com/)
* **Authentication:** [bcryptjs](https://www.npmjs.com/package/bcryptjs) & [jsonwebtoken](https://www.npmjs.com/package/jsonwebtoken)
* **OCR Service:** [Google Cloud Vision API](https://cloud.google.com/vision)
* **Email Service:** [SendGrid](https://sendgrid.com/)
* **Recipe API:** [Spoonacular API](https://spoonacular.com/food-api)

---

## ⚙️ Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

You will need to have the following installed on your machine:
* [Node.js](https://nodejs.org/en/download/) (which includes npm)
* An account with [MongoDB Atlas](https://www.mongodb.com/cloud/atlas), [Google Cloud Platform](https://cloud.google.com/), and [SendGrid](https://sendgrid.com/).

### Installation

1.  **Clone the repo**
    ```sh
    git clone [https://github.com/HARINIC04/Expiry_Tracker.git](https://github.com/HARINIC04/Expiry_Tracker.git)
    ```
2.  **Install Frontend Dependencies**
    ```sh
    cd Expiry_Tracker
    npm install
    ```
3.  **Install Backend Dependencies**
    ```sh
    cd backend
    npm install
    ```
4.  **Set up Environment Variables**
    * In the `backend` folder, create a `.env` file and add your secret keys:
        ```env
        DATABASE_URL=YOUR_MONGODB_CONNECTION_STRING
        JWT_SECRET=YOUR_JWT_SECRET
        SENDGRID_API_KEY=YOUR_SENDGRID_API_KEY
        SENDGRID_VERIFIED_EMAIL=YOUR_VERIFIED_SENDGRID_EMAIL
        ```
    * Place your Google Cloud Vision `.json` key file in the `backend` folder and update its name in `server.js`.

### Running the Application

You will need two terminals running simultaneously.

1.  **Run the Backend Server** (from the `backend` folder)
    ```sh
    node server.js
    ```
2.  **Run the Frontend App** (from the root `Expiry_Tracker` folder)
    ```sh
    npm start
    ```
    Your application will be available at `http://localhost:3000`.