import os
from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
from routes.api import api_bp

load_dotenv()

def create_app():
    app = Flask(__name__)
    
    # Configure CORS
    frontend_url = os.getenv('FRONTEND_URL', 'http://localhost:3000')
    CORS(app, origins=[frontend_url])
    
    # Register blueprints
    app.register_blueprint(api_bp, url_prefix='/api')
    
    @app.route('/health')
    def health_check():
        return {'status': 'healthy', 'service': 'cnn-app-viz-backend'}, 200
    
    return app

if __name__ == '__main__':
    app = create_app()
    port = int(os.getenv('BACKEND_PORT', 5000))
    debug = os.getenv('FLASK_ENV') == 'development'
    app.run(host='0.0.0.0', port=port, debug=debug)