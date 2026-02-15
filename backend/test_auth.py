import requests
import time

BASE_URL = "http://127.0.0.1:8000"

def wait_for_server():
    for _ in range(10):
        try:
            response = requests.get(f"{BASE_URL}/")
            if response.status_code == 200:
                print("Server is up!")
                return True
        except:
            pass
        time.sleep(1)
    print("Server failed to start.")
    return False

def test_auth():
    if not wait_for_server():
        return

    # 1. Register
    email = f"test_{int(time.time())}@example.com"
    payload = {
        "email": email,
        "password": "password123",
        "name": "Test User",
        "roleId": 2
    }
    print(f"Registering {email}...")
    try:
        res = requests.post(f"{BASE_URL}/auth/register", json=payload)
        if res.status_code == 200:
            print("Register Success:", res.json())
        else:
            print("Register Failed:", res.text)
            return
    except Exception as e:
        print("Register Error:", e)
        return

    # 2. Login
    login_payload = {
        "email": email,
        "password": "password123"
    }
    print("Logging in...")
    try:
        res = requests.post(f"{BASE_URL}/auth/login", json=login_payload)
        if res.status_code == 200:
            print("Login Success:", res.json())
        else:
            print("Login Failed:", res.text)
    except Exception as e:
        print("Login Error:", e)

if __name__ == "__main__":
    test_auth()
