import Foundation
import PDFKit
import AppKit
let doc = PDFDocument(url: URL(fileURLWithPath: CommandLine.arguments[1]))!
let output = URL(fileURLWithPath: CommandLine.arguments[2], isDirectory:true)
try FileManager.default.createDirectory(at: output, withIntermediateDirectories:true)
var pages: [[String:Any]] = []
for i in 0..<doc.pageCount {
 let p = doc.page(at:i)!, s = p.string ?? ""
 let bounds = p.bounds(for:.mediaBox)
 var lines: [[String:Any]] = []
 let ns = s as NSString
 var pos = 0
 while pos < ns.length {
  let range = ns.lineRange(for:NSRange(location:pos,length:0)); let line = ns.substring(with:range).trimmingCharacters(in:.whitespacesAndNewlines)
  if !line.isEmpty, let sel = p.selection(for:range) {
   let rect = sel.bounds(for:p)
   lines.append(["text":line,"x":(rect.minX-bounds.minX)/bounds.width,"y":(bounds.maxY-rect.maxY)/bounds.height,"w":rect.width/bounds.width,"h":rect.height/bounds.height])
  }
  pos = NSMaxRange(range)
 }
 pages.append(["page":i+1,"text":s,"lines":lines])
 if i >= 11 && i < 141 {
  let size = NSSize(width:2200,height:2200*bounds.height/bounds.width)
  let img = p.thumbnail(of:size,for:.mediaBox)
  if let tiff = img.tiffRepresentation, let rep = NSBitmapImageRep(data:tiff), let jpg = rep.representation(using:.jpeg,properties:[.compressionFactor:0.87]) { try jpg.write(to:output.appendingPathComponent("page-\(i+1).jpg")) }
 }
}
try JSONSerialization.data(withJSONObject:pages).write(to:URL(fileURLWithPath:"data/pages.json"))
