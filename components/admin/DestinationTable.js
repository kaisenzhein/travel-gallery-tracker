import Icon from '../Icons';
import Photo from '../Photo';

// Display only: Admin.js decides what Edit and Delete do.
export default function DestinationTable({ destinations, onEdit, onDelete }) {
  return (
    <div className="table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Destination</th><th>Region</th><th>Category</th><th>Featured</th>
            <th><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {destinations.map((destination) => (
            <tr key={destination.id}>
              <td>
                <div className="table-destination">
                  <Photo src={destination.image_url} alt="" />
                  <div><strong>{destination.name}</strong><span>{destination.province}</span></div>
                </div>
              </td>
              <td>{destination.region}</td>
              <td><span className="tag">{destination.category}</span></td>
              <td>{destination.featured ? 'Yes' : '-'}</td>
              <td>
                <div className="table-actions">
                  <button aria-label={`Edit ${destination.name}`} onClick={() => onEdit(destination)}>
                    <Icon name="edit" size={18} />
                  </button>
                  <button className="danger-icon" aria-label={`Delete ${destination.name}`}
                    onClick={() => onDelete(destination)}><Icon name="trash" size={18} /></button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {destinations.length === 0 && (
        <p className="table-empty">No destinations found. Add a place or try another search.</p>
      )}
    </div>
  );
}
