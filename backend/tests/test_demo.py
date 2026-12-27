from fastapi import FastAPI
from fastapi.testclient import TestClient


demo_app = FastAPI()


@demo_app.get("/")
def demo_home():
    return {"message": "Hello test"}


client = TestClient(demo_app)


def test_homepage():
    response = client.get('/')
    # if true, test continues. if false, test raises AssertionError
    assert response.status_code == 200
