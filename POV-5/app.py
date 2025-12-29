from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from flask_cors import CORS

app = Flask(__name__)
CORS(app)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///notes.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

class Note(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    content = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


with app.app_context():
    db.create_all()


def note_to_dict(note):
    return {
        'id': note.id,
        'title': note.title,
        'content': note.content,
        'created_at': note.created_at.isoformat(),
        'updated_at': note.updated_at.isoformat()
    }


@app.route('/api/notes', methods=['GET'])
def get_notes():
    notes = Note.query.order_by(Note.updated_at.desc()).all()
    return jsonify([note_to_dict(note) for note in notes])


@app.route('/api/notes/<int:note_id>', methods=['GET'])
def get_note(note_id):
    note = Note.query.get_or_404(note_id)
    return jsonify(note_to_dict(note))


@app.route('/api/notes', methods=['POST'])
def create_note():
    data = request.get_json()

    if not data or not data.get('title'):
        return jsonify({'error': 'Title is required'}), 400

    note = Note(
        title=data['title'],
        content=data.get('content', '')
    )

    db.session.add(note)
    db.session.commit()

    return jsonify(note_to_dict(note)), 201


@app.route('/api/notes/<int:note_id>', methods=['PUT'])
def update_note(note_id):
    note = Note.query.get_or_404(note_id)
    data = request.get_json()

    if 'title' in data:
        note.title = data['title']
    if 'content' in data:
        note.content = data['content']

    note.updated_at = datetime.utcnow()
    db.session.commit()

    return jsonify(note_to_dict(note))


@app.route('/api/notes/<int:note_id>', methods=['DELETE'])
def delete_note(note_id):
    note = Note.query.get_or_404(note_id)
    db.session.delete(note)
    db.session.commit()

    return jsonify({'message': 'Note deleted successfully'})


@app.route('/api/notes/search', methods=['GET'])
def search_notes():
    query = request.args.get('q', '')

    if not query:
        return jsonify({'error': 'Search query is required'}), 400

    notes = Note.query.filter(
        (Note.title.contains(query)) | (Note.content.contains(query))
    ).order_by(Note.updated_at.desc()).all()

    return jsonify([note_to_dict(note) for note in notes])


@app.route('/')
def index():
    return '''
    <h1>Notes REST API</h1>
    <p>Available endpoints:</p>
    <ul>
        <li>GET /api/notes - Get all notes</li>
        <li>GET /api/notes/{id} - Get single note</li>
        <li>POST /api/notes - Create new note</li>
        <li>PUT /api/notes/{id} - Update note</li>
        <li>DELETE /api/notes/{id} - Delete note</li>
        <li>GET /api/notes/search?q={query} - Search notes</li>
    </ul>
    <p>Note: Use Content-Type: application/json for POST and PUT requests</p>
    '''


print("Сервер запущен на http://localhost:5000")
print("API доступен по http://localhost:5000/api/notes")
app.run(debug=True, port=5000)