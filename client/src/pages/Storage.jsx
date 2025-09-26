import { useState, useEffect } from "react";
import { storage } from "../utils/firebase";
import { ref, uploadBytes, listAll, getDownloadURL, getMetadata, deleteObject } from "firebase/storage";
import { FaFolder, FaFilePdf, FaFileWord, FaFileExcel, FaFileImage, FaFileAlt } from "react-icons/fa";
import { FiEye, FiTrash2 } from "react-icons/fi";
import Loading from "../components/Loading";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const getIconByFileType = (fileType) => {
  if (fileType.includes("pdf")) return <FaFilePdf className="text-red-600 text-xl" />;
  if (fileType.includes("word") || fileType.includes("msword")) return <FaFileWord className="text-blue-500 text-xl" />;
  if (fileType.includes("excel")) return <FaFileExcel className="text-green-600 text-xl" />;
  if (fileType.includes("image")) return <FaFileImage className="text-pink-500 text-xl" />;
  return <FaFileAlt className="text-gray-500 text-xl" />;
};

const Storage = () => {

  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  useEffect(() => {
    if (!user?.isTeamLead && !user?.isAdmin) {
      // If the user is neither a Team Lead nor an Admin, redirect them to an unauthorized page
      navigate("/"); // Or another page for unauthorized users
    }
  }, [user, navigate]);

  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [currentPath, setCurrentPath] = useState("uploads/");
  const [loading, setLoading] = useState(true);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);

  const fetchFilesAndFolders = async (path) => {
    setLoading(true);
    const listRef = ref(storage, path);
    const items = await listAll(listRef);

    const folderItems = [];
    const fileItems = [];

    await Promise.all(
      items.prefixes.map(async (folderRef) => {
        folderItems.push({
          name: folderRef.name,
          fullPath: folderRef.fullPath,
        });
      })
    );

    await Promise.all(
      items.items.map(async (fileRef) => {
        const fileUrl = await getDownloadURL(fileRef);
        const metadata = await getMetadata(fileRef);
        fileItems.push({
          name: fileRef.name,
          url: fileUrl,
          size: metadata.size,
          type: metadata.contentType || "unknown",
          timestamp: metadata.timeCreated || Date.now(),
        });
      })
    );

    setFolders(folderItems);
    setFiles(fileItems);
    setLoading(false);
  };

  useEffect(() => {
    fetchFilesAndFolders(currentPath);
  }, [currentPath]);

  const uploadFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileRef = ref(storage, `${currentPath}/${file.name}`);
    await uploadBytes(fileRef, file);
    fetchFilesAndFolders(currentPath); // Refresh the list after uploading
  };

  const handleDeleteClick = (fileName) => {
    setFileToDelete(fileName);
    setShowConfirm(true);
  };

  const confirmDelete = async () => {
    const fileRef = ref(storage, `${currentPath}/${fileToDelete}`);
    await deleteObject(fileRef);
    setFiles((prev) => prev.filter((file) => file.name !== fileToDelete));
    setShowConfirm(false);
    setFileToDelete(null);
  };

  const openFolder = (folderPath) => {
    setCurrentPath(folderPath + "/");
  };

  const goBack = () => {
    const pathSegments = currentPath.split("/").filter(Boolean);
    if (pathSegments.length > 1) {
      pathSegments.pop();
      setCurrentPath(pathSegments.join("/") + "/");
    } else {
      setCurrentPath("uploads/");
    }
  };

  return (
    <div className="w-full md:px-6 px-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold">File Storage</h1>
        <input type="file" onChange={uploadFile} className="hidden" id="file-upload" />
      </div>
      <button onClick={goBack} disabled={currentPath === "uploads/"} className="mb-4 bg-gray-300 rounded-md px-4 py-2">
        Go Back
      </button>

      {loading ? (
        <Loading />
      ) : (
        <div>
          <div className="flex flex-wrap mb-4">
            {folders.map((folder) => (
              <div
                key={folder.name}
                onClick={() => openFolder(folder.fullPath)}
                className="flex items-center p-4 border rounded shadow bg-white cursor-pointer m-2"
              >
                <FaFolder className="text-yellow-600 text-2xl mr-2" />
                <p>{folder.name}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-1">
            {files.map((file) => (
              <div key={file.name} className="flex flex-col items-center p-4 border rounded shadow bg-white">
                {getIconByFileType(file.type)}
                <p className="text-center font-semibold mt-2">{file.name}</p>
                <p className="text-sm text-gray-600">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                <p className="text-sm text-gray-500">{new Date(file.timestamp).toLocaleString()}</p>
                <div className="mt-2 flex space-x-1">
                  <button onClick={() => window.open(file.url)} className="text-blue-500">
                    <FiEye className="text-xl" />
                  </button>
                  <button onClick={() => handleDeleteClick(file.name)} className="text-red-500">
                    <FiTrash2 className="text-xl" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showConfirm && (
        <div className="fixed inset-0 flex items-center justify-center bg-gray-800 bg-opacity-50">
          <div className="bg-white p-6 rounded shadow-md text-center">
            <p>Are you sure you want to delete {fileToDelete}?</p>
            <div className="mt-4 flex justify-center space-x-4">
              <button onClick={confirmDelete} className="bg-red-500 text-white px-4 py-2 rounded">Yes</button>
              <button onClick={() => setShowConfirm(false)} className="bg-gray-300 text-gray-800 px-4 py-2 rounded">No</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Storage;