/** @format */

const kakaoLoginButton = document.querySelector("#kakao");
const naverLoginButton = document.querySelector("#naver");

const userImage = document.querySelector("img");
const userName = document.querySelector("#user_name");
const logoutButton = document.querySelector("#logout_button");

const KAKAO_CLIENT_ID = "b8ee2b64e46d0680911d0a0e214a1834";
const REDIRECT_URI = "http://localhost:5500";
const NAVER_CLIENT_ID = "mjZ1l0IdYUMEuY6SKLh5";
const NAVER_CLIENT_SECRET = "YRf2VMpqXP";
const naverSecret = "it_is_me";

let kakaoAccessToken = "";
let naverAccessToken = "";

function renderUserInfo(profileImage, nickname) {
  if (userImage) userImage.src = profileImage || "";
  if (userName) userName.textContent = nickname || "";
}

kakaoLoginButton.onclick = () => {
  location.href = `https://kauth.kakao.com/oauth/authorize?client_id=${KAKAO_CLIENT_ID}&redirect_uri=${REDIRECT_URI}&response_type=code`;
};

naverLoginButton.onclick = () => {
  location.href = `https://nid.naver.com/oauth2.0/authorize?client_id=${NAVER_CLIENT_ID}&response_type=code&redirect_uri=${REDIRECT_URI}&state=${naverSecret}`;
};

window.onload = () => {
  const url = new URL(location.href);
  const urlParams = url.searchParams;
  const authorizationCode = urlParams.get("code");
  const naverState = urlParams.get("state");

  if (authorizationCode) {
    if (naverState) {
      axios
        .post("http://localhost:3000/naver/login", {
          authorizationCode,
          state: naverState,
        })
        .then((res) => {
          naverAccessToken = res.data;
          return axios.post("http://localhost:3000/naver/userinfo", { naverAccessToken });
        })
        .then((res) => {
          renderUserInfo(res.data.profile_image, res.data.name);
        })
        .catch((err) => console.error(err));
    } else {
      axios
        .post("http://localhost:3000/kakao/login", { authorizationCode })
        .then((res) => {
          kakaoAccessToken = res.data;
          return axios.post("http://localhost:3000/kakao/userinfo", { kakaoAccessToken });
        })
        .then((res) => {
          renderUserInfo(res.data.profile_image, res.data.nickname);
        })
        .catch((err) => console.error(err));
    }
  }
};

logoutButton.onclick = () => {
  axios
    .delete("http://localhost:3000/kakao/logout", {
      data: { kakaoAccessToken },
    })
    .then((res) => console.log(res.data));

  renderUserInfo("", "");
};
