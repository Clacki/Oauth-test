/** @format */

require("dotenv").config();

const express = require("express");
const cors = require("cors");
const axios = require("axios");

const app = express();

const KAKAO_CLIENT_ID = process.env.KAKAO_CLIENT_ID;
const REDIRECT_URI = process.env.REDIRECT_URI;
const NAVER_CLIENT_ID = process.env.NAVER_CLIENT_ID;
const NAVER_CLIENT_SECRET = process.env.NAVER_CLIENT_SECRET;

const PORT = process.env.PORT || 3000;

app.use(
  cors({
    origin: ["http://localhost:5500", "http://127.0.0.1:5500"],
    methods: ["OPTIONS", "POST", "DELETE"],
  }),
);

app.use(express.json());

app.post("/kakao/login", (req, res) => {
  const { authorizationCode } = req.body;

  const body = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: KAKAO_CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    code: authorizationCode,
  });

  axios
    .post("https://kauth.kakao.com/oauth/token", body, {
      headers: { "Content-type": "application/x-www-form-urlencoded;charset=utf-8" },
    })
    .then((response) => {
      res.send(response.data.access_token);
    })
    .catch((err) => {
      console.log(err.response?.data || err.message);
      res.status(500).send("토큰 발급 실패");
    });
});

app.post("/kakao/userinfo", (req, res) => {
  const { kakaoAccessToken } = req.body;

  axios
    .get("https://kapi.kakao.com/v2/user/me", {
      headers: {
        Authorization: `Bearer ${kakaoAccessToken}`,
        "Content-type": "application/x-www-form-urlencoded;charset=utf-8",
      },
    })
    .then((response) => res.json(response.data.properties)) // { nickname, profile_image, ... }
    .catch((err) => {
      console.log(err.response?.data || err.message);
      res.status(500).send("유저정보 조회 실패");
    });
});

app.post("/naver/login", async (req, res) => {
  try {
    const { authorizationCode, state } = req.body;

    const params = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: NAVER_CLIENT_ID,
      client_secret: NAVER_CLIENT_SECRET,
      code: authorizationCode,
      state,
    });

    const response = await axios.post("https://nid.naver.com/oauth2.0/token", params, {
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
    });

    return res.send(response.data.access_token);
  } catch (err) {
    console.log("NAVER LOGIN ERROR:", err.response?.data || err.message);
    return res.status(500).send("NAVER LOGIN ERROR");
  }
});

app.post("/naver/userinfo", (req, res) => {
  const { naverAccessToken } = req.body;

  axios
    .get("https://openapi.naver.com/v1/nid/me", {
      headers: {
        Authorization: `Bearer ${naverAccessToken}`,
        "Content-Type": "application/x-www-form-urlencoded;charset=utf-8",
      },
    })
    .then((response) => res.json(response.data.response))
    .catch((err) => {
      console.log("NAVER USERINFO ERROR:", err.response?.data || err.message);
      res.status(500).send("NAVER USERINFO ERROR");
    });
});

app.delete("/kakao/logout", (req, res) => {
  const { kakaoAccessToken } = req.body;

  axios
    .post(
      "https://kapi.kakao.com/v1/user/logout",
      {},
      {
        headers: { Authorization: `Bearer ${kakaoAccessToken}` },
      },
    )
    .then(() => res.send("로그아웃 성공!"))
    .catch((err) => {
      console.log(err.response?.data || err.message);
      res.status(500).send("로그아웃 실패");
    });
});

app.listen(PORT, () => console.log("서버 열림!!"));
