console.log("js loaded successfully");


const db = new PouchDB('local');
const remoteCouch = 'http://admin:admin@localhost:5984/kaggle_dataset';

// pulling in the forms to make it easier to access the values
const createForm = document.getElementById('createForm');
const updateForm = document.getElementById('updateForm');
const deleteForm = document.getElementById('deleteForm');
const viewForm = document.getElementById('viewForm');

function sync() {

  const opts = { live: true, retry: true };

  const syncHandler = db.sync(remoteCouch, opts)
    .on('change', () => {
      console.log("Change detected in db:");
     
    })
    .on('paused', () => console.log("Sync is up to date or offline"))
    .on('active', () => console.log("Sync has started back up again"))
    .on('complete', () => console.log(" Initial sync has been completed succesfully"))
    .on('error', err => console.log("Sync error occured: " + err.message));
}



//this eventlistener is an example to show my create/post fucntion
createForm.addEventListener("submit", async e => {
  e.preventDefault();
  const form = e.target;

  //creating documwent to post to database
  const newDoc = {
    _id: new Date().toISOString(),
    rank: form.rank.value.trim(),
    name: form.name.value.trim(),
    platform: form.platform.value.trim(),
    year: form.year.value.trim(),
    genre: form.genre.value.trim(),
    publisher: form.publisher.value.trim(),
    NASales: form.nasales.value.trim(),
    EUSales: form.eusales.value.trim(),
    JPSales: form.jpsales.value.trim(),
    OtherSales: form.othersales.value.trim()
  };
      
  //sending doc to database with values from form
      await db.put(newDoc);
      
    

    form.reset();
    
});

//this eventlistener is an example to show my update/pull fucntion
updateForm.addEventListener("submit", async e => {
   const form = e.target;

   //getting values from submitted form
  const _id = form.id.value.trim();
  const rank2 = form.rank2.value.trim();
  const name2 = form.name2.value.trim();
  const platform2 = form.platform2.value.trim();
  const year2 = form.year2.value.trim();
  const genre2 = form.genre2.value.trim();
  const publisher2 = form.publisher2.value.trim();
  const NASales2 = form.nasales2.value.trim();
  const EUSales2 = form.eusales2.value.trim();
  const JPSales2 = form.jpsales2.value.trim();
  const Othersales2 = form.othersales2.value.trim();

 
    //retrieveing doc from database to update it
    const doc = await db.get(_id);
    console.log(doc);
    //setting values to send back to the database
    doc.rank = rank2;
    doc.name = name2;
    doc.platform = platform2;
    doc.year = year2;
    doc.genre = genre2;
    doc.publisher = publisher2;
    doc.NASales = NASales2;
    doc.EUSales = EUSales2;
    doc.JPSales = JPSales2;
    doc.Othersales = Othersales2;
   
    //sending updated doc to database with values from form
      await db.put(doc);
      
    

    form.reset();
});


//this eventlistener is an example to show my delete fucntion
deleteForm.addEventListener("submit", async e => {
    const form = e.target;

    //getting values from submitted form
    const _id = form.deleteID.value.trim();

  
    //retrieveing doc from database to delete it
    const doc = await db.get(_id);
 
    //deleting doc from database
    await db.remove(doc);
        
    

    form.reset();
});

//this eventlistener is an example to show my view/read fucntion
viewForm.addEventListener("submit", async e => {
   e.preventDefault();

   const form = e.target;
   const viewDoc = document.getElementById('viewDoc');

   //getting id from submitted form to pull document from database
   const _id = form.viewID.value.trim();
 
 
    //retrieveing doc from database to show it
    const doc = await db.get(_id);
    
   //putting doc into pre tag in the html
    viewDoc.textContent = JSON.stringify(doc, null, 2);
    

    form.reset();
});


//Called here so they stay up to sync always
sync();