import requests

def test_cors():
    url = "http://127.0.0.1:8000/auth/login"
    
    origins_to_test = [
        "http://localhost:5173",
        "http://127.0.0.1:5173", 
        "null"
    ]

    for origin in origins_to_test:
        headers = {
            "Origin": origin,
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type"
        }
        
        print(f"\n--- Testing Origin: {origin} ---")
        try:
            res = requests.options(url, headers=headers)
            print(f"Status Code: {res.status_code}")
            if res.status_code != 200:
                print("Response:", res.text)
            else:
                print("Access-Control-Allow-Origin:", res.headers.get('access-control-allow-origin'))
        except Exception as e:
            print(f"Error: {e}")

if __name__ == "__main__":
    test_cors()
