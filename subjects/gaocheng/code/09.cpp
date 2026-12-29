// 09　升序插入，先搬最右边
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
bool insertAsc(int a[],int &n,int cap,int x){
    if(n>=cap) return false;
    int k=0;
    while(k<n && a[k]<=x) ++k;
    for(int i=n;i>k;--i)
        a[i]=a[i-1];
    a[k]=x;
    ++n;
    return true;
}
int main(){
    int a[5]={1,3,5,7},n=4;
    insertAsc(a,n,5,4);
    for(int i=0;i<n;++i) cout<<a[i]<<" ";
    cout<<insertAsc(a,n,5,9);
    return 0;
}
